<script>
    import "../styles/profile.scss";
    import NavigationMenu from "../lib/navigation/NavigationMenu.svelte";
    import {apiReplay} from "../lib/utils/getProfile.js";
    import {onMount, onDestroy} from "svelte";
    import {locale, translate} from "../lib/i18n.js";
    $: t = (key, params) => translate($locale, key, params);

    export let uuid;

    let replay = null;
    let step = 0;
    let playing = false;
    let timer = null;
    let error = '';

    // Board state after the first `step` events: opened bubbles are shown, misses are let go on the
    // next open, matches stay. Enough to follow the game without re-running the rules.
    $: cells = buildCells(replay, step);
    $: maxStep = replay?.events?.length ?? 0;

    function buildCells(data, upto) {
        const shown = new Map();
        const matched = new Set();
        let pending = [];
        if (!data?.events) return [];
        for (const event of data.events.slice(0, upto)) {
            if (event.type === 'open') {
                shown.set(event.bubbleId, event.bubbleImg);
                pending.push(event.bubbleId);
            } else if (event.type === 'match') {
                for (const id of event.bubbles) matched.add(id);
                pending = [];
            } else if (event.type === 'miss') {
                pending = [];
            }
        }
        // A miss closes its two bubbles on the following open.
        if (upto < data.events.length && data.events[upto]?.type === 'open') {
            const next = data.events[upto];
            if (next.type === 'open') {
                for (const id of pending) {
                    const closed = data.events.slice(upto).find(e => e.type === 'open' && e.bubbleId !== id);
                    if (!closed || closed.bubbleId === next.bubbleId) shown.delete(id);
                }
            }
        }
        return Array.from({length: 100}, (_, id) => ({
            img: shown.get(id),
            matched: matched.has(id)
        }));
    }

    function load() {
        onMount(async () => {
            const {ok, data} = await apiReplay(uuid);
            if (ok) replay = data;
            else error = 'Replay not found or not yours';
        });
    }

    function togglePlay() {
        playing = !playing;
        if (playing) tick();
        else clearTimeout(timer);
    }

    function tick() {
        clearTimeout(timer);
        if (!playing) return;
        if (step >= maxStep) { playing = false; return; }
        step += 1;
        timer = setTimeout(tick, 700);
    }

    onDestroy(() => clearTimeout(timer));
    load();
</script>

<svelte:head>
    <title>Bubble Match: {t('replay')}</title>
</svelte:head>

<NavigationMenu/>
<div class="wrapper profile-page">
    <section class="profile-card">
        <header class="profile-main-header">
            <h1>{t('replay')}</h1>
            <div class="profile-actions">
                <button class="profile-button secondary" on:click={() => step = Math.max(0, step - 1)}>{t('back')}</button>
                <button class="profile-button" on:click={togglePlay}>{playing ? t('pause') : t('play')}</button>
                <button class="profile-button secondary" on:click={() => step = Math.min(maxStep, step + 1)}>{t('next')}</button>
            </div>
        </header>
        {#if error}
            <p class="profile-message error">{error}</p>
        {:else if replay}
            <p>{t('playersCount', {count: replay.players ? JSON.parse(replay.players).length : 0})} · {t('stepOf', {step, total: maxStep})}
                {#if replay.debug}<em>{t('debugGame')}</em>{/if}</p>
            <div class="replay-board">
                {#each cells as cell}
                    <div class="replay-cell" class:matched={cell.matched}>
                        {#if cell.img}<img src={`/bubbles/50shashek_${cell.img}.png`} alt="bubble" />{/if}
                    </div>
                {/each}
            </div>
        {:else}
            <p class="profile-loading">{t('loading')}</p>
        {/if}
    </section>
</div>
