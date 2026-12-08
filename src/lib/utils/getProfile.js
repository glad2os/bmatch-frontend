import config from "./config";
import {clearSession} from "./cookies.js";
let apiUrl = config.apiUrl

// Refresh tokens are single-use: a second parallel request would rotate the token again and its
// 401 would clear the cookies written by the first one. Single-flight keeps every caller on one
// request while it is in progress.
let refreshInFlight = null;

// The JWT is an HttpOnly cookie, so every call must send credentials. On an
// expired access cookie, refresh once and retry before giving up.
export function refreshSession() {
    if (!refreshInFlight) {
        refreshInFlight = fetch(`${apiUrl}/api/user/refresh`, {
            method: 'POST',
            credentials: 'include'
        })
            .then(response => response.ok)
            .catch(() => false)
            .finally(() => { refreshInFlight = null; });
    }
    return refreshInFlight;
}

// `refreshOnNotFound` is for /api/user/profile, which the gateway answers with 404 when the
// access cookie is already gone (an expired cookie is dropped by the browser). Public resources
// legitimately return 404, so they must not trigger a session refresh.
async function request(path, options = {}, refreshOnNotFound = false) {
    let response = await fetch(`${apiUrl}${path}`, {...options, credentials: 'include'});
    if ((response.status === 401 || (refreshOnNotFound && response.status === 404))
        && await refreshSession()) {
        response = await fetch(`${apiUrl}${path}`, {...options, credentials: 'include'});
    }
    return response;
}

export async function getProfile() {
    const response = await request('/api/user/profile', {
        method: 'GET',
        headers: {'Content-Type': 'application/json'}
    }, true);

    switch (response.status) {
        case 500:
            alert("Server error" + (await response.json()).message);
            return null;
        case 401:
            clearSession();
            if (!window.location.href.includes('/game/'))
                window.location.href = '/login';
            return null;
        case 200:
            return response.json();
        default:
            return null;
    }
}

export async function apiLogin(email, password) {
    const response = await fetch(`${apiUrl}/api/user/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, password}),
    });

    let data = await response.json();
    switch (response.status) {
        case 200:
            return data;
        default:
            alert(data.message);
            return null;
    }
}

export async function apiSignUp(email, password, username) {
    const response = await fetch(`${apiUrl}/api/user/create`, {
        method: 'POST',
        credentials: 'include',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            "username": username,
            "password": password,
            "email": email
        }),
    });

    let data = await response.json();
    switch (response.status) {
        case 200:
            return data;
        default:
            alert(data.message);
            return null;
    }
}

export async function apiLogout() {
    clearSession();
    await fetch(`${apiUrl}/api/user/logout`, {method: 'POST', credentials: 'include'});
}

async function sendJson(path, method, body) {
    const response = await request(path, {
        method,
        headers: {'Content-Type': 'application/json'},
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    let data = null;
    try {
        data = await response.json();
    } catch {
        // Empty body (e.g. 401 or 404).
    }
    return {ok: response.ok, status: response.status, data};
}

// Saves the signed-in user's profile; returns {ok, status, data} with the updated profile or an error message.
export function apiUpdateProfile(profile) {
    return sendJson('/api/user/profile', 'PUT', profile);
}

export function apiChangePassword(currentPassword, newPassword) {
    return sendJson('/api/user/password', 'PUT', {currentPassword, newPassword});
}

// Public profile, readable without signing in (shared links).
export function apiPublicProfile(userId) {
    return sendJson(`/api/user/public/${encodeURIComponent(userId)}`, 'GET');
}

// Averages of the analysed games of a player (bmatch-analytics), public like the profile.
export function apiPlayerStats(userId) {
    return sendJson(`/api/user/public/${encodeURIComponent(userId)}/stats`, 'GET');
}

export function apiLeaderboard(limit = 50) {
    return sendJson(`/api/user/leaderboard?limit=${encodeURIComponent(limit)}`, 'GET');
}

export function apiPublicReplays(userId) {
    return sendJson(`/api/user/public/${encodeURIComponent(userId)}/replays`, 'GET');
}

export function apiReplay(gameUuid) {
    return sendJson(`/api/user/replay/${encodeURIComponent(gameUuid)}`, 'GET');
}

export function apiForgotPassword(email) {
    return sendJson('/api/user/password/forgot', 'POST', {email});
}

export function apiResetPassword(token, password) {
    return sendJson('/api/user/password/reset', 'POST', {token, password});
}

export function apiConfirmEmail(token) {
    return sendJson(`/api/user/email/confirm?token=${encodeURIComponent(token)}`, 'GET');
}
