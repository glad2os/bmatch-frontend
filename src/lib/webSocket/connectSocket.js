import { io } from 'socket.io-client';
import { getCookie } from '../utils/cookies.js';

// Opens a Socket.IO connection that sends the JWT once, in the handshake, instead of in every
// message. The token is read on each (re)connect, so a new login is picked up. Guests connect
// without one. The server refuses a bad or expired token; the client does not retry that.
export function connectSocket(url, { onAuthError } = {}) {
    const socket = io(`${url}/`, {
        auth: callback => {
            const token = getCookie('token');
            callback(token ? { token } : {});
        }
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
