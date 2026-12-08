<script>
    import "../styles/home.scss";
    import bg from "../assets/bg.png";
    import { hasSession } from '../lib/utils/cookies.js';
    import {getProfile} from "../lib/utils/getProfile.js";
    import {generateRange} from "../lib/utils/mmr.js";
    import {navigate} from "svelte-routing";
    import {connectSocket} from "../lib/webSocket/connectSocket.js";
    import config from "../lib/utils/config.js";
    import {onDestroy} from "svelte";
    import {locale, translate} from "../lib/i18n.js";
    $: t = key => translate($locale, key);

    let queueSocket = null;
    let searching = false;

    function quickPlay() {
        if (!hasSession()) { window.location.href = '/login'; return; }
        searching = true;
        queueSocket = connectSocket(config.wsLobbyUrl);
        queueSocket.on('connect', () => queueSocket.emit('findGame', {}));
        queueSocket.on('matchQueued', () => {});
        queueSocket.on('matchFound', ({uuid}) => {
            queueSocket.disconnect();
            navigate(`/game/${uuid}`);
        });
        // Already in a running game: go there instead of queueing again.
        queueSocket.on('activeGame', ({uuid}) => {
            queueSocket.disconnect();
            navigate(`/game/${uuid}`);
        });
    }

    function cancelSearch() {
        queueSocket?.disconnect();
        queueSocket = null;
        searching = false;
    }

    onDestroy(() => queueSocket?.disconnect());

    async function checkCookieAndRedirect() {
        if (hasSession()) {
            let profile = await getProfile();
            if (!profile) { navigate('/login'); return; }
            let roomNumber = `${profile.username}#${generateRange(profile.mmr)}`
            navigate(`/create-lobby/${encodeURIComponent(roomNumber)}`);
        } else {
            window.location.href = '/login';
        }
    }
</script>

<svelte:head>
    <title>Bubble Match</title>
</svelte:head>

<main style="background-image: url({bg});">
    <div class="start-game" on:click={checkCookieAndRedirect}>{t('startGame')}
    </div>
    <div class="start-game" on:click={quickPlay}>{t('quickPlay')}</div>
    {#if searching}
        <div class="matchmaking-overlay" role="status">
            <p>{t('lookingForPlayers')}</p>
            <button type="button" class="button" on:click={cancelSearch}>{t('cancel')}</button>
        </div>
    {/if}
</main>
