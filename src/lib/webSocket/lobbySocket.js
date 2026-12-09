import config from '../utils/config.js';
import { connectSocket } from './connectSocket.js';

export function initializeLobbySocket({
    onPlayerListUpdated,
    systemMessage,
    onLobbyRemoved,
    userExist,
    gameRedirect,
    gameUUID,
    activeGame,
    lobbyID,
    onAuthError,
    createLobbyMode = false,
    onLobbyCreated
}) {

    const socket = connectSocket(config.wsLobbyUrl, { onAuthError });

    // Join on every connect: the server keeps the seat for a few seconds after a disconnect, and a
    // reconnected socket has a new id that is not in the lobby room yet. A brand-new lobby is
    // created by the server, so its id cannot be chosen (or taken over) by the client.
    socket.on('connect', () => {
        if (createLobbyMode) socket.emit('createLobby', {});
        else socket.emit('join', { lobbyID });
    });

    socket.on('lobbyCreated', data => {
        onLobbyCreated?.(data);
    });

    socket.on('playerList', playerList => {
        let currentLobbyPlayers = JSON.parse(playerList.Players || '[]');
        onPlayerListUpdated({ currentLobbyPlayers: currentLobbyPlayers });
    });

    socket.on('lobbyRemoved', () => {
        onLobbyRemoved();
    })

    socket.on('userExist', () => {
        userExist();
    });

    socket.on('gameRedirect', () => {
        gameRedirect();
    });

    socket.on('systemMessage', data => {
        systemMessage(JSON.parse(data));
    });

    socket.on('gameUUID', data => {
        gameUUID(data.uuid);
    });

    // Sent instead of joining when the user is still in a running game.
    socket.on('activeGame', data => {
        activeGame(data.uuid);
    });

    return socket;
}

export function joinLobby(socket, data) {
    socket.emit('join', data);
}

export function generateGame(socket, data) {
    socket.emit('generateGame', data);
}
