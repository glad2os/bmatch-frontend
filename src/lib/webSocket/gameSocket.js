import config from '../utils/config.js';
import { connectSocket } from './connectSocket.js';

const PING_INTERVAL_MS = 5000;
const PING_TIMEOUT_MS = 2000;

export function initializeGameSocket(
    {
        onPlayerListUpdated,
        onBotProgress,
        systemMessage,
        gameAction,
        timeRequested,
        isPaused,
        openBubble,
        closeBubbles,
        getCurrentPlayer,
        onGameOver,
        onLeftGame,
        onDebugMode,
        onUserExist,
        userAlreadyInGame,
        onReceiveMessage,
        onPing,
        gameUUID,
        onConnected,
        onJoined,
        onAuthError
    }) {

    const socket = connectSocket(config.wsGameUrl, { onAuthError });

    // A bot's progress towards a guaranteed find, after each of its moves.
    socket.on('botProgress', data => {
        onBotProgress(data);
    });

    socket.on('playerList', playerList => {
        onPlayerListUpdated(playerList);
    });

    socket.on('receiveMessage', (data) => {
        onReceiveMessage(data)
    });

    socket.on('userExist', (data) => {
        onUserExist(data);
    });

    socket.on('timeRequested', data => {
        timeRequested(data);
    })

    socket.on('systemMessage', message => {
        systemMessage(message);
    });

    socket.on('userAlreadyInGame', message => {
        userAlreadyInGame(message);
    })

    socket.on('gameAction', action => {
        gameAction(action);
    });

    socket.on('currentPlayer', data => {
        getCurrentPlayer(data);
    });

    socket.on('openBubble', data => {
        openBubble(data);
    });

    socket.on('isPaused', data => {
        isPaused(data);
    })
    socket.on('closeBubbles', data => {
        closeBubbles(data);
    });

    socket.on('gameOver', data => {
        onGameOver(data);
    })

    // Debug mode ("debug end" in the chat): every turn is played automatically.
    socket.on('debugMode', () => {
        onDebugMode();
    })

    // Confirms that this user left the game (see leaveGame).
    socket.on('leftGame', () => {
        onLeftGame();
    })

    // Latency next to the player: a ping every few seconds, answered through the ack.
    let pingInterval;
    function measureLatency() {
        const start = Date.now();
        socket.timeout(PING_TIMEOUT_MS).emit('ping', error => {
            if (!error) onPing(Date.now() - start);
        });
    }
    // Join on every connect, not once: after a reconnect the socket has a new id that is in no room
    // on the server. The server answers with the full state and the game version (see joinServer).
    let reconnected = false;
    socket.on('connect', () => {
        onConnected?.(reconnected);
        reconnected = true;
        socket.emit('join', { gameUUID }, answer => onJoined?.(answer));
        clearInterval(pingInterval);
        measureLatency();
        pingInterval = setInterval(measureLatency, PING_INTERVAL_MS);
    });
    socket.on('disconnect', () => {
        clearInterval(pingInterval);
    });

    return socket;
}

// Asks for the whole board again (the server answers a join with it), e.g. after a missed change.
export function requestGameState(socket, gameUUID) {
    socket.emit('join', { gameUUID });
}
