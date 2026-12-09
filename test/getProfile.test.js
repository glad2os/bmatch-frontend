import {afterEach, describe, expect, it, vi} from 'vitest';
import {getProfile, refreshSession} from '../src/lib/utils/getProfile.js';

describe('refreshSession', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('shares one request between parallel callers', async () => {
        let finish;
        const fetchMock = vi.fn(() => new Promise(resolve => {
            finish = resolve;
        }));
        vi.stubGlobal('fetch', fetchMock);

        const calls = [refreshSession(), refreshSession(), refreshSession()];
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/api/user/refresh'), expect.objectContaining({
            method: 'POST',
            credentials: 'include'
        }));

        finish({ok: true});
        expect(await Promise.all(calls)).toEqual([true, true, true]);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('starts a new request after the previous one finished', async () => {
        const fetchMock = vi.fn(() => Promise.resolve({ok: false}));
        vi.stubGlobal('fetch', fetchMock);

        expect(await refreshSession()).toBe(false);
        expect(await refreshSession()).toBe(false);
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('does not refresh when a guest opens a page without a session marker', async () => {
        vi.stubGlobal('document', {cookie: ''});
        const fetchMock = vi.fn(() => Promise.resolve({status: 404}));
        vi.stubGlobal('fetch', fetchMock);

        expect(await getProfile()).toBeNull();
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/api/user/profile'),
            expect.objectContaining({credentials: 'include'}));
    });
});
