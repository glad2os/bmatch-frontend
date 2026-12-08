import {CanvasSource, Texture} from 'pixi.js';
import {BUBBLE_ASPECT} from './geometry.js';

// Bubble pictures are 591 x 570 px but are shown at about 90 CSS px; they are scaled down once on load
// (mipmaps handle smaller boards) so 50 opened pictures do not take ~70 MB of video memory.
export const TEXTURE_WIDTH = 256;
export const TEXTURE_HEIGHT = Math.round(TEXTURE_WIDTH * BUBBLE_ASPECT);

// Texture pixels per CSS pixel on a full-size board (860px / 10 columns).
const TEXELS_PER_PX = TEXTURE_WIDTH / 86;

// Glows replace the CSS drop-shadow filters. All bubble pictures share the closed bubble's outline
// (within a pixel), so each glow is baked once from it and tinted per player. Sizes are the CSS
// drop-shadow blur radii they stand in for; `boost` makes up for drop-shadows that were stacked.
const GLOWS = {
    tight: {radiusPx: 2, boost: 2.2},
    wide: {radiusPx: 11, boost: 1.8},
    halo: {radiusPx: 22, boost: 1.6}
};

// Found pairs: CSS grayscale(0.7) brightness(0.8).
const MUTED_GRAYSCALE = 0.7;
const MUTED_BRIGHTNESS = 0.8;

function loadImage(src) {
    const image = new Image();
    image.decoding = 'async';
    image.src = src;
    return image.decode().then(() => image);
}

function scaledCanvas(image) {
    const canvas = document.createElement('canvas');
    canvas.width = TEXTURE_WIDTH;
    canvas.height = TEXTURE_HEIGHT;
    const context = canvas.getContext('2d', {willReadFrequently: true});
    if (!context) throw new Error('2D canvas is not supported');
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);
    return canvas;
}

function toTexture(canvas) {
    return new Texture({source: new CanvasSource({resource: canvas, autoGenerateMipmaps: true})});
}

function mutedCanvas(source) {
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const context = canvas.getContext('2d');
    const sourceContext = source.getContext('2d');
    if (!context || !sourceContext) throw new Error('2D canvas is not supported');
    const pixels = sourceContext.getImageData(0, 0, source.width, source.height);
    const data = pixels.data;
    const keep = 1 - MUTED_GRAYSCALE;
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        data[i] = (luma + (r - luma) * keep) * MUTED_BRIGHTNESS;
        data[i + 1] = (luma + (g - luma) * keep) * MUTED_BRIGHTNESS;
        data[i + 2] = (luma + (b - luma) * keep) * MUTED_BRIGHTNESS;
    }
    context.putImageData(pixels, 0, 0);
    return canvas;
}

// Box widths whose three passes approximate a Gaussian blur with this standard deviation.
function gaussianBoxes(sigma, passes = 3) {
    const ideal = Math.sqrt(12 * sigma * sigma / passes + 1);
    let lower = Math.floor(ideal);
    if (lower % 2 === 0) lower--;
    const upper = lower + 2;
    const lowerCount = Math.round((12 * sigma * sigma - passes * lower * lower - 4 * passes * lower - 3 * passes) / (-4 * lower - 4));
    return Array.from({length: passes}, (_, i) => (i < lowerCount ? lower : upper));
}

// One box-blur pass along rows (step 1) or columns (step = width); pixels outside count as transparent.
function boxBlur(from, to, width, height, radius, vertical) {
    const lines = vertical ? width : height;
    const length = vertical ? height : width;
    const step = vertical ? width : 1;
    const lineStep = vertical ? 1 : width;
    const scale = 1 / (2 * radius + 1);
    for (let line = 0; line < lines; line++) {
        const start = line * lineStep;
        let sum = 0;
        for (let i = 0; i <= radius && i < length; i++) sum += from[start + i * step];
        for (let i = 0; i < length; i++) {
            to[start + i * step] = sum * scale;
            const add = i + radius + 1;
            const drop = i - radius;
            if (add < length) sum += from[start + add * step];
            if (drop >= 0) sum -= from[start + drop * step];
        }
    }
}

// A white, blurred copy of the outline of `source`, padded so the blur is not cut off. The bubble itself
// is cut out of it: the part under the bubble is hidden anyway, and it would show through found pairs,
// which are drawn semi-transparent sprite by sprite (CSS opacity faded the bubble and its glow as one).
function glowCanvas(source, {radiusPx, boost}) {
    // CSS drop-shadow blur radius = 2 standard deviations.
    const sigma = radiusPx / 2 * TEXELS_PER_PX;
    const pad = Math.ceil(sigma * 3) + 2;
    const width = source.width + 2 * pad;
    const height = source.height + 2 * pad;

    const sourceContext = source.getContext('2d');
    if (!sourceContext) throw new Error('2D canvas is not supported');
    const sourceData = sourceContext.getImageData(0, 0, source.width, source.height).data;
    let alpha = new Float32Array(width * height);
    for (let y = 0; y < source.height; y++) {
        for (let x = 0; x < source.width; x++) {
            alpha[(y + pad) * width + x + pad] = sourceData[(y * source.width + x) * 4 + 3] / 255;
        }
    }
    let scratch = new Float32Array(width * height);
    for (const box of gaussianBoxes(sigma)) {
        const radius = (box - 1) / 2;
        boxBlur(alpha, scratch, width, height, radius, false);
        boxBlur(scratch, alpha, width, height, radius, true);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D canvas is not supported');
    const pixels = context.createImageData(width, height);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = y * width + x;
            const sx = x - pad, sy = y - pad;
            const inside = sx >= 0 && sy >= 0 && sx < source.width && sy < source.height
                ? sourceData[(sy * source.width + sx) * 4 + 3] / 255
                : 0;
            pixels.data[i * 4] = 255;
            pixels.data[i * 4 + 1] = 255;
            pixels.data[i * 4 + 2] = 255;
            pixels.data[i * 4 + 3] = Math.min(1, alpha[i] * boost) * (1 - inside) * 255;
        }
    }
    context.putImageData(pixels, 0, 0);
    return canvas;
}

// Loads bubble pictures on demand and keeps a full-colour and a muted texture of each.
export class BubbleTextures {
    constructor(closedSrc) {
        this.closedSrc = closedSrc;
        this.entries = new Map();
        this.glows = {};
        // Alpha of the closed bubble, used to hit-test the visible shape instead of its rectangle.
        /** @type {Uint8Array | null} */
        this.mask = null;
    }

    async init() {
        const closedCanvas = scaledCanvas(await loadImage(this.closedSrc));
        this.entries.set(this.closedSrc, {ready: this.makeEntry(closedCanvas)});
        for (const [name, glow] of Object.entries(GLOWS)) {
            this.glows[name] = toTexture(glowCanvas(closedCanvas, glow));
        }
        const context = closedCanvas.getContext('2d');
        if (!context) throw new Error('2D canvas is not supported');
        const data = context.getImageData(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT).data;
        this.mask = new Uint8Array(TEXTURE_WIDTH * TEXTURE_HEIGHT);
        for (let i = 0; i < this.mask.length; i++) this.mask[i] = data[i * 4 + 3];
    }

    makeEntry(canvas) {
        return {full: toTexture(canvas), muted: toTexture(mutedCanvas(canvas))};
    }

    // Starts loading `src` if needed. A picture that fails to load is shown as a closed bubble.
    request(src) {
        let entry = this.entries.get(src);
        if (!entry) {
            entry = {ready: null};
            entry.promise = loadImage(src)
                .then(image => {
                    if (!this.destroyed) entry.ready = this.makeEntry(scaledCanvas(image));
                })
                .catch(error => {
                    console.error(`Could not load bubble picture ${src}`, error);
                    entry.ready = this.entries.get(this.closedSrc).ready;
                    entry.fallback = true;
                });
            this.entries.set(src, entry);
        }
        return entry.promise ?? Promise.resolve();
    }

    // {full, muted} textures of `src`, or null while it is loading.
    get(src) {
        return this.entries.get(src)?.ready ?? null;
    }

    // Opacity of the closed bubble at a point given in texture coordinates (0..1).
    alphaAt(u, v) {
        const x = Math.floor(u * TEXTURE_WIDTH);
        const y = Math.floor(v * TEXTURE_HEIGHT);
        if (!this.mask || x < 0 || y < 0 || x >= TEXTURE_WIDTH || y >= TEXTURE_HEIGHT) return 0;
        return this.mask[y * TEXTURE_WIDTH + x];
    }

    destroy() {
        this.destroyed = true;
        for (const entry of this.entries.values()) {
            if (!entry.ready || entry.fallback) continue;
            entry.ready.full.destroy(true);
            entry.ready.muted.destroy(true);
        }
        Object.values(this.glows).forEach(texture => texture.destroy(true));
        this.entries.clear();
    }
}
