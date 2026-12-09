<script>
    import "../../styles/game.scss";
    import PlayerBlock from './PlayerBlock.svelte';
    import Toolbox from "./Toolbox.svelte";
    import GameField from "./GameField.svelte";
    import {onMount} from "svelte";
    import {hasSession} from "../utils/cookies.js";
    import {getProfile} from "../utils/getProfile.js";
    import {notify} from "../utils/notices.js";
    import {initializeGameSocket, requestGameState} from "./../webSocket/gameSocket.js";
    import {applyGameAction, emptyBoard} from "./board.js";
    import {emitWithAnswer} from "./../webSocket/connectSocket.js";
    import guestSvg from "./../../assets/guest.svg";
    import {playerColor, playerKey} from "./playerColors.js";
    import ConfirmDialog from "./ConfirmDialog.svelte";
    import GameOverDialog from "./GameOverDialog.svelte";
    import {locale, translate} from "../i18n.js";
    $: t = (key, params) => translate($locale, key, params);

    let socket;
    let players = [];
    let messages = [];

    export let room;

    let openBubbles = [];
    let isYourTurn = false;

    // Who opened each bubble (bubbleId -> player key), learned from openBubble events.
    const owners = new Map();
    // Pairs already matched, as sent by the server.
    /** @type {any[]} */
    let matchedBubbles = [];
    // Bubbles opened in the current turn that are neither matched nor closed yet (bubbleId -> bubble).
    const pendingBubbles = new Map();
    // A turn that times out after one pick gets no closeBubbles event; hide such bubbles after this delay.
    const PENDING_HIDE_DELAY_MS = 2500;
    let currentPlayerKey = null;

    // A bot that took the seat of a player who left keeps that seat's colour, so the leaver's pairs keep it too.
    $: playerColors = Object.fromEntries(players.flatMap(player => [
        [playerKey(player.type, player.userId), player.color],
        ...(player.replaces ? [[playerKey(player.replaces.type, player.replaces.id), player.color]] : [])
    ]));
    // Spectators have no seat, so their hover outline stays white.
    $: hoverColor = players.find(player => player.type !== 'Bot' && player.userId === profileId)?.color ?? '#FFFFFF';

    let profileId = null;
    let destroyed = false;

    let gamePaused = false;
    // Debug mode: the server plays every turn, manual clicks are not accepted.
    let debugMode = false;

    $: gameStyle = gamePaused ? 'filter: saturate(0);' : '';


    let timerInterval;
    let totalSeconds;

    // Game version: the actionId of the latest action this client knows. Each move carries the version
    // it was made for, so the server refuses a move made for a board that has changed since ('stale').
    // A second click sent before the answer to the first is made for the version the first one creates.
    let actionId = 0;
    let lastMoveFor = -1;

    // Found pairs come as changes; a change that does not fit the board means one was missed, and the
    // whole board is asked for again. Changes are ignored until it arrives (also after a reconnect).
    /** @type {any} */
    let board = emptyBoard;
    let awaitingBoard = true;

    function resyncBoard() {
        if (awaitingBoard) return;
        awaitingBoard = true;
        console.warn('Board out of sync, asking for it again');
        requestGameState(socket, room);
    }

    function knowVersion(id) {
        if (Number.isInteger(id)) actionId = Math.max(actionId, id);
    }

    async function sendOpenedBubble(bubbleId) {
        if (!socket || !isYourTurn) return;
        const movedFor = Math.max(actionId, lastMoveFor + 1);
        lastMoveFor = movedFor;
        const answer = await emitWithAnswer(socket, 'sendOpenedBubble', {bubbleId, gameUUID: room, actionId: movedFor});
        if (answer?.ok) return;
        // Not applied, offline or no answer: the next move starts from the server's version.
        if (answer) {
            knowVersion(answer.actionId);
            console.warn('Move refused:', answer.reason);
        }
        lastMoveFor = -1;
    }

    function toOpenBubble(bubbleData, matched) {
        const bubbleId = parseInt(bubbleData.bubbleId);
        // The server stores who opened each bubble of a found pair (openedBy), so colours survive a reconnect.
        const openedBy = bubbleData.openedBy;
        return {
            id: `item${bubbleId}`,
            src: `/bubbles/50shashek_${bubbleData.bubbleImg}.png`,
            owner: owners.get(bubbleId) ?? (openedBy ? playerKey(openedBy.type, openedBy.id) : null),
            matched
        };
    }

    function renderBubbles() {
        openBubbles = [
            ...matchedBubbles.map(bubble => toOpenBubble(bubble, true)),
            ...[...pendingBubbles.values()].map(bubble => toOpenBubble(bubble, false))
        ];
    }

    function hidePendingOf(previousPlayerKey) {
        setTimeout(() => {
            if (destroyed) return;
            for (const bubbleId of pendingBubbles.keys()) {
                if (owners.get(bubbleId) === previousPlayerKey) pendingBubbles.delete(bubbleId);
            }
            renderBubbles();
        }, PENDING_HIDE_DELAY_MS);
    }

    function startTimer(seconds) {
        if (timerInterval) {
            clearInterval(timerInterval);
        }
        // The server sends the remaining time with a fractional part on join.
        totalSeconds = Math.ceil(seconds);

        timerInterval = setInterval(() => {
            if(totalSeconds > 0) totalSeconds--;

            if (totalSeconds <= 0) {
                clearInterval(timerInterval);
            }
        }, 1000);
    }


    onMount(async () => {

        if (hasSession()) {
            let profile = await getProfile();
            profileId = profile?.id ?? null;
        }

        if (destroyed) return;
        socket = initializeGameSocket({
            onPlayerListUpdated: (data) => {
                // Sent on join and when a seat changes; keep the measured latency.
                const latencyByKey = Object.fromEntries(players.map(player => [playerKey(player.type, player.userId), player.latency]));
                players = data.map((player, index) => ({
                    ...player,
                    latency: latencyByKey[playerKey(player.type, player.id)] ?? '',
                    userId: player.id,
                    id: index + 1,
                    color: playerColor(index),
                    isActive: playerKey(player.type, player.id) === currentPlayerKey,
                    img: {guestSvg}
                }));
            },
            onBotProgress: ({id, findProgress}) => {
                players = players.map(player => player.type === 'Bot' && player.userId === id ? {...player, findProgress} : player);
            },
            onReceiveMessage: (data) => {
                messages = [...messages, {username: data.username, content: data.message}];
            },
            systemMessage: (data) => {
                console.log(data);
            },
            onUserExist: () => {
                socket.disconnect();
                notify(t('disconnected'))
            },
            onPing: (latency) => {
                let currentIndex = players.findIndex(u => u.userId === profileId);
                if (currentIndex !== -1) {
                    players[currentIndex].latency = `${latency} ms`;
                }
            },
            gameAction: (data) => {
                const isBoard = Array.isArray(data.openBubbles);
                if (awaitingBoard && !isBoard) return;
                const next = applyGameAction(board, data);
                if (!next) {
                    resyncBoard();
                    return;
                }
                board = next;
                if (isBoard) awaitingBoard = false;
                knowVersion(data.actionId);
                matchedBubbles = board.matched;
                matchedBubbles.forEach(bubble => pendingBubbles.delete(parseInt(bubble.bubbleId)));
                // The first pick of a turn in progress (e.g. when joining mid-turn) belongs to the sender.
                // After a miss the server already clears it, so bubbles waiting for closeBubbles stay pending.
                const requested = data.requestedBubbles;
                if (requested && !Array.isArray(requested) && requested.bubbleId != null) {
                    const bubbleId = parseInt(requested.bubbleId);
                    if (!owners.has(bubbleId) && data.sender?.type) {
                        owners.set(bubbleId, playerKey(data.sender.type, data.sender.id));
                    }
                    pendingBubbles.set(bubbleId, requested);
                }
                renderBubbles();
            },
            userAlreadyInGame: (data) => {
                notify(t('alreadyInGame', {game: data}))
            },
            timeRequested: (data) => {
                console.log(data);
                startTimer(data);
            },
            isPaused: (data) => {
                gamePaused = data.paused;
                if (gamePaused) clearInterval(timerInterval);
            },
            openBubble: (data) => {
                // The server switches the turn only after the bubble is opened, so the opener is the current player.
                const bubbleId = parseInt(data.bubbleId);
                owners.set(bubbleId, currentPlayerKey);
                pendingBubbles.set(bubbleId, data);
                renderBubbles();
            },
            closeBubbles: (data) => {
                for (const bubbleId of [parseInt(data.firstBubbleId), parseInt(data.secondBubbleId)]) {
                    pendingBubbles.delete(bubbleId);
                    owners.delete(bubbleId);
                }
                renderBubbles();
            },
            onDebugMode: () => {
                debugMode = true;
                clearInterval(timerInterval);
            },
            onLeftGame: () => {
                goHome();
            },
            onGameOver: (data) => {
                gameResult = data ?? {};
                resultsVisible = true;
                isYourTurn = false;
                clearInterval(timerInterval);
            },
            getCurrentPlayer: (data) => {
                const nextPlayerKey = playerKey(data.type, data.id);
                if (currentPlayerKey !== null && nextPlayerKey !== currentPlayerKey) hidePendingOf(currentPlayerKey);
                currentPlayerKey = nextPlayerKey;
                const currentPlayer = players.find(player => player.userId === data.id && player.type === data.type);
                if (!currentPlayer) return;
                players = players.map(player => ({...player, isActive: player === currentPlayer}));
                isYourTurn = profileId !== null && profileId === currentPlayer.userId && currentPlayer.type !== 'Bot';
            },
            gameUUID: room,
            onConnected: (reconnected) => {
                awaitingBoard = true;
                if (!reconnected) return;
                // Events sent while offline are lost (e.g. closeBubbles after a miss): drop the turn's
                // picks, the join answer brings the current board again.
                pendingBubbles.clear();
                lastMoveFor = -1;
                renderBubbles();
            },
            onJoined: (answer) => {
                if (answer?.ok) knowVersion(answer.actionId);
            },
            onAuthError: () => {
                notify(t('sessionExpired'));
                window.location.href = '/login';
            }
        });

        document.addEventListener('keydown', handleUserPause);
        document.addEventListener('keydown', handleExitKey);
    });

    // Results screen (gameOver); "View board" hides it, a button brings it back.
    let gameResult = null;
    let resultsVisible = false;

    // Early exit: Tab or "GG, WP" in the chat asks for confirmation first.
    let exitConfirmVisible = false;
    let exitChatMessage = null;
    let leaving = false;

    $: isSeatedPlayer = players.some(player => player.type !== 'Bot' && player.userId === profileId && !player.left);

    /** @param {string | null} [chatMessage] */
    function requestExit(chatMessage = null) {
        if (leaving) return;
        exitChatMessage = chatMessage;
        exitConfirmVisible = true;
    }

    function goHome() {
        window.location.href = '/';
    }

    function confirmExit() {
        exitConfirmVisible = false;
        // Spectators (and players who already left) just close the game page.
        if (!socket || !isSeatedPlayer) {
            goHome();
            return;
        }
        leaving = true;
        if (exitChatMessage) {
            socket.emit('chatMessage', {message: exitChatMessage, gameUUID: room});
        }
        socket.emit('leaveGame', {gameUUID: room});
        // Leave even if the confirmation (leftGame) does not arrive.
        setTimeout(goHome, 3000);
    }

    function handleExitKey(event) {
        if (event.key !== 'Tab' || exitConfirmVisible || gameResult) return;
        event.preventDefault();
        requestExit();
    }

    //user pause
    function handleUserPause(event) {
        if (event.key === "F9" || event.keyCode === 120) { // 120 это код клавиши F9
            if (socket) {
                socket.emit('userPause', {gameUUID: room});
            }
        }
    }


    import {onDestroy} from 'svelte';

    onDestroy(() => {
        destroyed = true;
        clearInterval(timerInterval);
        socket?.disconnect();
        document.removeEventListener('keydown', handleUserPause);
        document.removeEventListener('keydown', handleExitKey);
    });

    let chatVisible = false;

    function toggleChat() {
        chatVisible = !chatVisible;
    }

</script>

<div class="wrapper game" style={gameStyle}>
    <div class="bg">
        {#if debugMode}
            <div class="debug-badge" role="status">{t('debugBadge')}</div>
        {/if}
        <GameField {openBubbles} {playerColors} {hoverColor} on:bubbleClicked={e => sendOpenedBubble(e.detail)}
                   isYourTurn={isYourTurn && !debugMode}/>
    </div>
    <div class="toolbox">
        <Toolbox {chatVisible} {socket} {totalSeconds} {messages} toggleChat={toggleChat} {requestExit}/>
        <div class="player-wrapper" style="display: {chatVisible ? 'none' : 'flex'};">
            {#each players as player}
                <PlayerBlock {...player}/>
            {/each}
        </div>
    </div>
</div>

{#if gameResult && resultsVisible}
    <GameOverDialog {players} result={gameResult} {profileId}
                    on:close={() => resultsVisible = false}
                    on:home={goHome}/>
{:else if gameResult}
    <button type="button" class="results-reopen" on:click={() => resultsVisible = true}>{t('results')}</button>
{/if}

{#if exitConfirmVisible}
    <ConfirmDialog message={t('exitQuestion')} confirmLabel={t('exit')} cancelLabel={t('stay')}
                   on:confirm={confirmExit}
                   on:cancel={() => exitConfirmVisible = false}/>
{/if}
