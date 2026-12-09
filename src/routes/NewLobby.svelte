<script>
    import "../styles/new-lobby.scss";
    import NavigationMenu from "../lib/navigation/NavigationMenu.svelte";
    import guestSvg from "./../assets/guest.svg";
    import {getProfile} from "../lib/utils/getProfile.js";
    import {hasSession} from "../lib/utils/cookies.js";
    import {onMount, onDestroy} from "svelte";
    import {initializeLobbySocket, joinLobby, generateGame} from '../lib/webSocket/lobbySocket.js';
    import {copyToClipboard} from "./../lib/utils/uiHelpers.js";
    import {notify} from "../lib/utils/notices.js";
    import {locale, translate} from "../lib/i18n.js";
    $: t = (key, params) => translate($locale, key, params);

    let socket;
    let destroyed = false;

    let players = [];
    let playerId = 1;
    let lobbyID = '';
    let isLobbyRemoved = false;
    let addBotVisible = true;
    let startGameVisible = false;

    let readyVisible = false;

    let username = "Guest";
    let uuid = '';
    // Set when the server reports that this user is still in a running game.
    let activeGameUUID = null;

    onMount(async () => {
        if (hasSession()) {
            let profile = await getProfile();
            if (destroyed) return;
            if (!profile) { window.location.href = '/login'; return; }
            username = profile.username;

            const path = window.location.pathname;
            const segments = path.split('/');
            const isCreating = !path.includes('/create-lobby/');
            if (!isCreating) lobbyID = decodeURIComponent(segments[segments.length - 1]);

            socket = initializeLobbySocket({
                createLobbyMode: isCreating,
                onLobbyCreated: ({lobbyID: createdId}) => {
                    lobbyID = createdId;
                    // Keep the shareable URL without remounting the page.
                    window.history.replaceState({}, '', `/create-lobby/${encodeURIComponent(createdId)}`);
                },
                onPlayerListUpdated: ({currentLobbyPlayers}) => {

                    players = [];

                    for (let i = 0; i < currentLobbyPlayers.length; i++) {
                        players = [...players, {
                            id: playerId,
                            username: currentLobbyPlayers[i].username,
                            mmr: currentLobbyPlayers[i].mmr,
                            type: currentLobbyPlayers[i].type,
                            ready: currentLobbyPlayers[i].ready
                        }];
                        if (players.length === 4) {
                            addBotVisible = false;
                            startGameVisible = true;
                            readyVisible = false;
                        } else {
                            addBotVisible = true;
                            startGameVisible = false;
                            readyVisible = false;
                        }
                    }
                },
                systemMessage: (data) => {
                    notify(data.message)
                },
                onLobbyRemoved: () => {
                    socket.disconnect();
                    players = [];
                    lobbyID = "Removed";
                    isLobbyRemoved = true;
                    readyVisible = false;
                    addBotVisible = false;
                },

                userExist: () => {
                    socket.disconnect();
                    players = [];
                    lobbyID = " Connected from another tab or device";
                    isLobbyRemoved = true;
                },
                gameRedirect: () => {
                    readyVisible = true;
                },

                activeGame: (gameUUID) => {
                    activeGameUUID = gameUUID;
                    addBotVisible = false;
                    startGameVisible = false;
                },
                gameUUID: (data) => {
                    uuid = data;
                    window.location.href=`/game/${data}`;
                },
                lobbyID,
                onAuthError: () => {
                    window.location.href = '/login';
                }
            });

        } else {
            window.location.href = '/login';
        }
    });
    onDestroy(() => {
        destroyed = true;
        socket?.disconnect();
    });


    function addBot() {
        if (players.length < 4) {
            joinLobby(socket, {
                    type: "Bot",
                    lobbyID: lobbyID
                }
            );
        }
    }

    function requestGame() {
        if (players.length === 4) {
            generateGame(socket, {});
        }
    }

    function redirectGame() {
        window.location.href = '/game/' + uuid;
    }

</script>

<svelte:head>
    <title>{t('lobby')}: #{username}</title>
</svelte:head>

<NavigationMenu></NavigationMenu>
<div class="wrapper new-lobby">

    <div class="lobby-wrapper">
        <div class="header"><p>Lobby: {lobbyID}</p></div>
        <div class="user-block">
            {#each players as player}
                <div class="user">
                    <div class="left">
                        <img src="{guestSvg}" alt="">
                        <div class="user-info">
                            <p style="color: {player.ready || player.type ==='Bot' ? 'green' : ''}">{player.username}</p>
                            <p>{player.mmr} MMR</p>
                        </div>
                    </div>
                    <div class="right">
                        <p>{player.type}</p>
                    </div>
                </div>
            {/each}
        </div>
    </div>

    <div class="lobby-toolbox" style="display: {isLobbyRemoved ? 'none' : 'flex'}">
        {#if activeGameUUID}
            <p class="active-game">{t('stillInGame')}</p>
            <a class="button return-to-game" href="/game/{activeGameUUID}">
                <p>{t('returnToGame')}</p>
            </a>
        {/if}

        <button type="button" class="button" on:click={copyToClipboard}>
            <p>{t('copyLink')}</p>
        </button>

        <button type="button" class="button" on:click={addBot} style="display: {addBotVisible ? 'flex' : 'none'};">
            <p>{t('addBot')}</p>
        </button>

        <button type="button" class="button" on:click={requestGame} style="display: {startGameVisible ? 'flex' : 'none'};">
            <p>{t('startGame')}</p>
        </button>

    </div>
</div>
<button type="button" class="ready" on:click={redirectGame} style="display: {readyVisible ? 'flex' : 'none'};">
    {t('ready')}
</button>
