import {describe, expect, it} from 'vitest';
import {generateRange} from '../src/lib/utils/mmr.js';

describe('generateRange', () => {
    it('shows the ±1000 MMR lobby range', () => {
        expect(generateRange(2000)).toBe('1000-3000');
    });

    it('never goes below zero', () => {
        expect(generateRange(400)).toBe('0-1400');
    });
});
