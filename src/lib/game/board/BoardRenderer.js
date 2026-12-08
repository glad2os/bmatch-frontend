import {autoDetectRenderer, Color, Container, Sprite, Ticker} from 'pixi.js';
import {BOARD_ASPECT, CELL_COUNT, cellRect} from './geometry.js';
import {BubbleTextures, TEXTURE_HEIGHT, TEXTURE_WIDTH} from './textures.js';

// The canvas reaches this far (CSS px) beyond the board, so glows and the hover bounce of the outer
// bubbles are not cut off. Sideways it stays within the board plate (game.scss), which the page layout
// already leaves room for; a wider canvas would make narrow screens scroll sideways. Pointer events are
// taken from the board element itself, so this margin never covers the controls next to the board.
const PAD_X = 20;
const PAD_Y = 32;

// A bubble whose picture changes (opened or closed) flips: it narrows to an edge, swaps the picture
// and widens again. Bulk changes (joining or reconnecting) are applied at once.
const FLIP_MS = 320;
const MAX_ANIMATED_CHANGES = 4;

// Hovered bubbles bounce 8px twice a second; on leave they settle through these offsets over 1s.
const BOUNCE_PX = 8;
const BOUNCE_MS = 500;
const SETTLE_MS = 1000;
const SETTLE_OFFSETS = [-6, -4, -2, 0];

// The glow of bubbles opened this turn pulses with this period.
const PULSE_MS = 1200;
// Found pairs are muted to this opacity so the cells still in play stand out.
const MATCHED_ALPHA = 0.35;

// Bubble pixels with at least this alpha count as the bubble when hit-testing.
const HIT_ALPHA = 128;

/** @typedef {{target: any, shownSrc: string, flip: any, bounce: any, offset: number,
 *   halo?: any, wide?: any, tight?: any, bubble?: any, root?: any}} BoardCell */
/** @typedef {{mode: string, start: number, from?: number}} Bounce */

const easeInOut = t => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, t)));

export class BoardRenderer {
    // `host` is the board element: it sets the board's size and receives pointer events.
    constructor(host, {closedSrc, onBubbleClick}) {
        this.host = host;
        this.closedSrc = closedSrc;
        this.onBubbleClick = onBubbleClick;
        this.textures = new BubbleTextures(closedSrc);
        this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        this.width = 0;
        this.hovered = null;
        // Bubbles drawn with the hover outline: the hovered one and the other half of its opened pair.
        this.outlined = new Set();
        this.colors = new Map();
        this.hoverColor = this.parseColor('#FFFFFF');
        /** @type {any} */ this.frame = null;
        /** @type {any} */ this.renderer = null;
        /** @type {any} */ this.stage = null;
        /** @type {any} */ this.pixelRatioQuery = null;
        /** @type {any} */ this.onPixelRatioChange = null;
        this.destroyed = false;
        /** @type {BoardCell[]} */
        this.cells = Array.from({length: CELL_COUNT}, () => ({
            target: {src: closedSrc, state: null, ownerColor: null},
            shownSrc: closedSrc,
            /** @type {any} */
            flip: null,
            /** @type {Bounce | null} */
            bounce: null,
            offset: 0
        }));
    }

    async init() {
        await this.textures.init();
        if (this.destroyed) return;

        this.width = this.host.clientWidth;
        this.renderer = await autoDetectRenderer({
            preference: 'webgl',
            backgroundAlpha: 0,
            antialias: true,
            autoDensity: true,
            resolution: window.devicePixelRatio || 1,
            ...this.canvasSize()
        });
        if (this.destroyed) {
            this.renderer.destroy(true);
            return;
        }

        const canvas = this.renderer.canvas;
        Object.assign(canvas.style, {position: 'absolute', left: `${-PAD_X}px`, top: `${-PAD_Y}px`, pointerEvents: 'none'});
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', 'Game board');
        this.host.appendChild(canvas);

        this.stage = new Container();
        this.stage.position.set(PAD_X, PAD_Y);
        const closed = this.textures.get(this.closedSrc).full;
        for (const cell of this.cells) {
            const root = new Container();
            const glow = texture => {
                const sprite = new Sprite(texture);
                sprite.anchor.set(0.5);
                sprite.visible = false;
                root.addChild(sprite);
                return sprite;
            };
            cell.halo = glow(this.textures.glows.halo);
            cell.wide = glow(this.textures.glows.wide);
            cell.tight = glow(this.textures.glows.tight);
            cell.bubble = new Sprite(closed);
            cell.bubble.anchor.set(0.5);
            root.addChild(cell.bubble);
            cell.root = root;
            // Later rows overlap earlier ones, as the DOM order did.
            this.stage.addChild(root);
        }

        this.listen();
        this.renderNow();
    }

    listen() {
        this.onPointerMove = event => this.setHovered(this.cellAt(event));
        this.onPointerLeave = () => this.setHovered(null);
        this.onClick = event => {
            const index = this.cellAt(event);
            if (index !== null) this.onBubbleClick(index);
        };
        this.host.addEventListener('pointermove', this.onPointerMove);
        this.host.addEventListener('pointerleave', this.onPointerLeave);
        this.host.addEventListener('click', this.onClick);

        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(this.host);
        this.watchPixelRatio();
    }

    // Moving the window to a screen with another pixel density re-renders at the new density.
    watchPixelRatio() {
        this.pixelRatioQuery?.removeEventListener('change', this.onPixelRatioChange);
        this.pixelRatioQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
        this.onPixelRatioChange = () => {
            this.renderer.resolution = window.devicePixelRatio || 1;
            this.resize(true);
            this.watchPixelRatio();
        };
        this.pixelRatioQuery.addEventListener('change', this.onPixelRatioChange, {once: true});
    }

    canvasSize() {
        return {width: this.width + 2 * PAD_X, height: this.width * BOARD_ASPECT + 2 * PAD_Y};
    }

    resize(force = false) {
        const width = this.host.clientWidth;
        if (!force && width === this.width) return;
        this.width = width;
        const {width: canvasWidth, height: canvasHeight} = this.canvasSize();
        this.renderer.resize(canvasWidth, canvasHeight);
        // Resizing clears the canvas, so draw again right away instead of on the next frame.
        this.renderNow();
    }

    // Index of the topmost bubble under the pointer, or null. Bounce and flip are ignored so the target
    // does not jitter under a still cursor.
    cellAt(event) {
        if (!this.width) return null;
        const bounds = this.host.getBoundingClientRect();
        const x = event.clientX - bounds.left;
        const y = event.clientY - bounds.top;
        for (let index = CELL_COUNT - 1; index >= 0; index--) {
            const rect = cellRect(index, this.width);
            if (x < rect.x || y < rect.y || x >= rect.x + rect.width || y >= rect.y + rect.height) continue;
            if (this.textures.alphaAt((x - rect.x) / rect.width, (y - rect.y) / rect.height) >= HIT_ALPHA) return index;
        }
        return null;
    }

    setHovered(index) {
        this.host.style.cursor = index === null ? '' : 'pointer';
        if (index === this.hovered) return;
        this.hovered = index;
        this.updateOutlined();
    }

    // The hovered bubble and, if it is opened, every other opened bubble with the same picture.
    updateOutlined() {
        const next = new Set();
        if (this.hovered !== null) {
            next.add(this.hovered);
            const target = this.cells[this.hovered].target;
            if (target.state) {
                this.cells.forEach((cell, index) => {
                    if (cell.target.state && cell.target.src === target.src) next.add(index);
                });
            }
        }
        const now = performance.now();
        for (const index of this.outlined) {
            if (!next.has(index)) {
                const cell = this.cells[index];
                cell.bounce = {mode: 'settle', start: now, from: cell.offset};
            }
        }
        for (const index of next) {
            if (!this.outlined.has(index)) this.cells[index].bounce = {mode: 'bounce', start: now};
        }
        this.outlined = next;
        this.requestFrame();
    }

    // cells: [{src, state: null | 'pending' | 'matched', ownerColor}] for all 100 bubbles.
    setCells(targets) {
        const changed = [];
        targets.forEach((target, index) => {
            const cell = this.cells[index];
            if (target.src !== cell.target.src) changed.push(index);
            cell.target = target;
        });
        const animate = !this.reducedMotion && changed.length <= MAX_ANIMATED_CHANGES;
        const now = performance.now();
        for (const index of changed) {
            const cell = this.cells[index];
            const src = cell.target.src;
            const loading = this.textures.request(src);
            if (animate) {
                this.startFlip(cell, now);
            } else {
                cell.flip = null;
                loading.then(() => {
                    if (this.destroyed || cell.target.src !== src) return;
                    cell.shownSrc = src;
                    this.requestFrame();
                });
            }
        }
        this.updateOutlined();
    }

    setHoverColor(color) {
        this.hoverColor = this.parseColor(color);
        this.requestFrame();
    }

    startFlip(cell, now) {
        if (cell.flip) {
            const progress = (now - cell.flip.start) / FLIP_MS;
            // Still narrowing: the new picture is swapped in at the edge as planned.
            if (progress < 0.5) return;
            // Widening: narrow again from the current width.
            const widened = Math.min(1, (progress - 0.5) * 2);
            cell.flip.start = now - (1 - widened) / 2 * FLIP_MS;
            return;
        }
        cell.flip = {start: now};
    }

    parseColor(value) {
        let color = this.colors.get(value);
        if (!color) {
            const parsed = new Color(value);
            color = {tint: parsed.toNumber(), alpha: parsed.alpha};
            this.colors.set(value, color);
        }
        return color;
    }

    requestFrame() {
        if (this.frame !== null || !this.renderer || this.destroyed) return;
        // Pixi's housekeeping (texture GC) runs on Ticker.system, which otherwise spins every frame even
        // when the board is still. The board is the only Pixi user, so it runs only while the board animates.
        Ticker.system.start();
        this.frame = requestAnimationFrame(now => {
            this.frame = null;
            this.renderNow(now);
        });
    }

    renderNow(now = performance.now()) {
        if (!this.renderer || this.destroyed) return;
        let animating = false;
        for (let index = 0; index < CELL_COUNT; index++) {
            if (this.updateCell(index, now)) animating = true;
        }
        this.renderer.render(this.stage);
        if (animating) this.requestFrame();
        else if (this.frame === null) Ticker.system.stop();
    }

    // Positions and styles one bubble for this frame; returns whether it is still animating.
    updateCell(index, now) {
        const cell = this.cells[index];
        let animating = false;

        let widthScale = 1;
        if (cell.flip) {
            animating = true;
            let progress = (now - cell.flip.start) / FLIP_MS;
            if (progress >= 0.5 && cell.shownSrc !== cell.target.src) {
                if (this.textures.get(cell.target.src)) {
                    cell.shownSrc = cell.target.src;
                } else {
                    // Hold at the edge until the new picture has loaded.
                    cell.flip.start = now - FLIP_MS / 2;
                    progress = 0.5;
                }
            }
            if (progress >= 1) {
                cell.flip = null;
            } else {
                widthScale = progress < 0.5 ? 1 - easeInOut(progress * 2) : easeInOut((progress - 0.5) * 2);
            }
        }

        cell.offset = 0;
        if (cell.bounce) {
            animating = true;
            const elapsed = now - cell.bounce.start;
            if (cell.bounce.mode === 'bounce') {
                cell.offset = -BOUNCE_PX * Math.sin(Math.PI * elapsed / BOUNCE_MS) ** 2;
            } else if (elapsed >= SETTLE_MS) {
                cell.bounce = null;
            } else {
                const steps = [cell.bounce.from, ...SETTLE_OFFSETS];
                const position = elapsed / SETTLE_MS * SETTLE_OFFSETS.length;
                const step = Math.floor(position);
                cell.offset = steps[step] + (steps[step + 1] - steps[step]) * easeInOut(position - step);
            }
        }

        const rect = cellRect(index, this.width);
        const scale = rect.width / TEXTURE_WIDTH;
        cell.root.position.set(rect.x + rect.width / 2, rect.y + rect.height / 2 + cell.offset);
        cell.root.scale.set(scale * widthScale, rect.height / TEXTURE_HEIGHT);

        const outlined = this.outlined.has(index);
        const {state} = cell.target;
        const textures = this.textures.get(cell.shownSrc) ?? this.textures.get(this.closedSrc);
        const muted = state === 'matched' && !outlined;
        cell.bubble.texture = muted ? textures.muted : textures.full;
        cell.root.alpha = muted ? MATCHED_ALPHA : 1;

        // Glow strengths stand in for the CSS drop-shadows the bubbles used to have.
        let glow = null;
        let tight = 0, wide = 0, halo = 0;
        if (!state) {
            if (outlined) {
                glow = this.hoverColor;
                tight = 1;
                wide = 0.45;
            }
        } else {
            glow = this.parseColor(cell.target.ownerColor);
            if (outlined) {
                tight = 1;
                wide = 1;
            } else if (state === 'matched') {
                tight = 0.8;
            } else {
                animating = true;
                const pulse = 0.5 - 0.5 * Math.cos(2 * Math.PI * now / PULSE_MS);
                tight = 0.8;
                wide = 1;
                halo = 0.3 + 0.7 * pulse;
            }
        }
        for (const [sprite, strength] of [[cell.tight, tight], [cell.wide, wide], [cell.halo, halo]]) {
            sprite.visible = strength > 0;
            if (!sprite.visible) continue;
            sprite.tint = glow.tint;
            sprite.alpha = strength * glow.alpha;
        }

        return animating;
    }

    destroy() {
        this.destroyed = true;
        if (this.frame !== null) cancelAnimationFrame(this.frame);
        this.resizeObserver?.disconnect();
        this.pixelRatioQuery?.removeEventListener('change', this.onPixelRatioChange);
        this.host.removeEventListener('pointermove', this.onPointerMove);
        this.host.removeEventListener('pointerleave', this.onPointerLeave);
        this.host.removeEventListener('click', this.onClick);
        this.host.style.cursor = '';
        this.stage?.destroy({children: true});
        this.renderer?.destroy(true);
        this.textures.destroy();
        // Leave the shared ticker as Pixi starts it, for a board created later on this page.
        Ticker.system.start();
    }
}
