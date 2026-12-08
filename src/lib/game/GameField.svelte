<script>
    import closedBubbleSrc from '../../assets/item.png';
    import {createEventDispatcher, onDestroy, onMount} from 'svelte';
    import {UNKNOWN_OWNER_COLOR} from './playerColors.js';
    import {BOARD_ASPECT, CELL_COUNT} from './board/geometry.js';
    import {locale, translate} from "../i18n.js";
    $: t = (key, params) => translate($locale, key, params);

    export let openBubbles = [];
    export let isYourTurn = false;
    // Player key -> colour; opened bubbles glow in the colour of the player who opened them.
    export let playerColors = {};
    // Outline colour on hover: the viewer's own seat colour (white for spectators).
    export let hoverColor = '#FFFFFF';

    const dispatch = createEventDispatcher();

    // The board is drawn with WebGL (PixiJS) by BoardRenderer; this component turns game state into
    // what each of the 100 cells shows.
    let host;
    let board = null;
    let failed = false;
    let destroyed = false;

    $: cells = toCells(openBubbles, playerColors);
    $: board?.setCells(cells);
    $: board?.setHoverColor(hoverColor);

    function toCells(bubbles, colors) {
        const byId = new Map(bubbles.map(bubble => [bubble.id, bubble]));
        return Array.from({length: CELL_COUNT}, (_, i) => {
            const bubble = byId.get(`item${i}`);
            if (!bubble) return {src: closedBubbleSrc, state: null, ownerColor: null};
            return {
                src: bubble.src,
                // "pending": opened this turn, "matched": part of a found pair.
                state: bubble.matched ? 'matched' : 'pending',
                ownerColor: colors[bubble.owner] ?? UNKNOWN_OWNER_COLOR
            };
        });
    }

    function handleClick(index) {
        if (!isYourTurn) return;
        if (cells[index].src === closedBubbleSrc) {
            dispatch('bubbleClicked', String(index));
        }
    }

    onMount(() => {
        let renderer = null;
        // PixiJS is loaded only on the game page, not with the rest of the site.
        import('./board/BoardRenderer.js')
            .then(({BoardRenderer}) => {
                if (destroyed) return;
                renderer = new BoardRenderer(host, {closedSrc: closedBubbleSrc, onBubbleClick: handleClick});
                return renderer.init();
            })
            .then(() => {
                if (destroyed || !renderer) return;
                board = renderer;
            })
            .catch(error => {
                console.error('Could not start the WebGL board', error);
                renderer?.destroy();
                if (!destroyed) failed = true;
            });
        return () => renderer?.destroy();
    });

    onDestroy(() => {
        destroyed = true;
    });
</script>

<div class="game-container" bind:this={host} style="aspect-ratio: {1 / BOARD_ASPECT};">
    {#if failed}
        <p class="board-error">{t('boardError')}</p>
    {/if}
</div>
