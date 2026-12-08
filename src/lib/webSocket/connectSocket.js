import { io } from 'socket.io-client';

// Opens a Socket.IO connection. The JWT is an HttpOnly cookie, so it goes with the handshake
// headers instead of an auth field. Guests connect without one. The server refuses a bad or
// expired token; the client does not retry that.
export function connectSocket(url, { onAuthError } = {}) {
    const socket = io(`${url}/`, {
        withCredentials: true
    });
    socket.on('connect_error', error => {
        if (!socket.active) onAuthError?.(error.message);
    });
    return socket;
}

// Sends an event and resolves with the server's answer, or null when there is no connection or no
// answer in time. Nothing is buffered while offline: an old click must not be sent after a
// reconnect, the state comes again with the next join instead.
export function emitWithAnswer(socket, event, data, timeoutMs = 5000) {
    return new Promise(resolve => {
        if (!socket.connected) return resolve(null);
        socket.timeout(timeoutMs).emit(event, data, (error, answer) => resolve(error ? null : answer));
    });
}
