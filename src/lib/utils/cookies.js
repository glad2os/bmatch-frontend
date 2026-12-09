export function getCookie(name) {
    if (typeof document === 'undefined') return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
        const value = parts.pop();
        const cookie = value?.split(';').shift();
        return cookie === undefined ? null : decodeURIComponent(cookie);
    }
    return null;
}

export function setCookie(name, value, days = 7, path = '/') {
    const expires = new Date(Date.now() + days * 86400 * 1000).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=${path}`;
}

// The JWT itself is an HttpOnly cookie written by the gateway. This readable marker only drives
// UI guards; it carries no secret. The gateway writes has_session on login/refresh; the older
// client-written `session` cookie is still accepted so a session survives the frontend update.
export function hasSession() {
    return getCookie('has_session') !== null || getCookie('session') !== null;
}

export function setSession() {
    setCookie('session', '1');
}

export function clearSession() {
    if (typeof document === 'undefined') return;
    document.cookie = 'session=; Max-Age=0; path=/';
    document.cookie = 'has_session=; Max-Age=0; path=/';
}
