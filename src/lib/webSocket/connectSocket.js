import { io } from 'socket.io-client';
import { refreshSession } from '../utils/getProfile.js';

// Opens a Socket.IO connection. The JWT is an HttpOnly cookie, so it goes with the handshake
// headers instead of an auth field. Guests connect without one.
//
// The access cookie lives 15 minutes and the server verifies it only during the handshake. When a
// (re)connect is refused as unauthorized, refresh once and connect again; a second failure gives up.
/** @param {{onAuthError?: (message: string) => void}} [options] */
export function connectSocket(url, options = {}) {
    const {onAuthError} = options;
    const socket = io(`${url}/`, {
        withCredentials: true,
        transports: ['websocket']
    });

    // One refresh per failed handshake, no tighter than 10 seconds apart: a refreshed access
    // token is valid for another 15 minutes, while a broken session must not loop forever.
    let lastRefresh = 0;
    socket.on('connect_error', async error => {
        if (error.message === 'unauthorized' && Date.now() - lastRefresh > 10_000) {
            lastRefresh = Date.now();
            if (await refreshSession()) {
                socket.connect();
                return;
            }
        }
        if (!socket.active) {
            if (onAuthError) onAuthError(error.message);
            else if (typeof window !== 'undefined') window.location.href = '/login';
        }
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
