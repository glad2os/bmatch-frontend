<script>
    import "../styles/home.scss";
    import bg from "../assets/bg.png";
    import { hasSession } from '../lib/utils/cookies.js';
    import {getProfile} from "../lib/utils/getProfile.js";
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
        queueSocket.on('matchCancelled', () => { searching = false; });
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
        const socket = queueSocket;
        queueSocket = null;
        searching = false;
        if (!socket) return;
        // Tell the server first: just dropping the socket also works, but an explicit cancel frees
        // the queue entry immediately and lets the UI leave the "searching" state.
        socket.timeout(1000).emit('cancelFind', {}, () => socket.disconnect());
    }

    onDestroy(() => queueSocket?.disconnect());

    async function checkCookieAndRedirect() {
        if (hasSession()) {
            let profile = await getProfile();
            if (!profile) { navigate('/login'); return; }
            navigate('/create-lobby');
        } else {
            window.location.href = '/login';
        }
    }
</script>

<svelte:head>
    <title>Bubble Match</title>
</svelte:head>

<main style="background-image: url({bg});">
    <button type="button" class="start-game" on:click={checkCookieAndRedirect}>{t('startGame')}
    </button>
    <button type="button" class="start-game" on:click={quickPlay}>{t('quickPlay')}</button>
    {#if searching}
        <div class="matchmaking-overlay" role="status">
            <p>{t('lookingForPlayers')}</p>
            <button type="button" class="button" on:click={cancelSearch}>{t('cancel')}</button>
        </div>
    {/if}
</main>
