<svelte:head>
    <title>Bubble Match: {t('gameTitle')} #{room}</title>
</svelte:head>

<script>
    import NavigationMenu from '../lib/navigation/NavigationMenu.svelte';
    import GameWrapper from "../lib/game/GameWrapper.svelte";
    import {locale, translate} from "../lib/i18n.js";
    $: t = key => translate($locale, key);

    export let room;
</script>

<NavigationMenu/>
<GameWrapper {room}/>