import {writable} from 'svelte/store';

// Small in-page notice list instead of alert(): errors stay visible in the UI and can be read by
// assistive technology. The host component is mounted once in App.svelte.
let nextId = 0;
/** @type {import('svelte/store').Writable<Array<{id: number, message: string, type: string}>>} */
export const notices = writable([]);

/** @param {string} message @param {string} [type] @param {number} [ttl] */
export function notify(message, type = 'error', ttl = 6000) {
    if (!message) return;
    const id = ++nextId;
    notices.update(items => [...items, {id, message, type}]);
    if (ttl > 0 && typeof setTimeout !== 'undefined') {
        setTimeout(() => dismiss(id), ttl);
    }
}

export function dismiss(id) {
    notices.update(items => items.filter(item => item.id !== id));
}
