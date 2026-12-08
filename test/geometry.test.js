import {describe, expect, it} from 'vitest';
import {CELL_COUNT, COLUMNS, cellRect} from '../src/lib/game/board/geometry.js';

describe('board geometry', () => {
    it('has a 10 x 10 board', () => {
        expect(COLUMNS).toBe(10);
        expect(CELL_COUNT).toBe(100);
    });

    it('lays bubbles out left to right, then top to bottom', () => {
        const first = cellRect(0, 1000);
        const second = cellRect(1, 1000);
        const nextRow = cellRect(10, 1000);

        expect(second.x).toBeGreaterThan(first.x);
        expect(second.y).toBe(first.y);
        expect(nextRow.x).toBe(first.x);
        expect(nextRow.y).toBeGreaterThan(first.y);
    });

    it('compresses rows', () => {
        const first = cellRect(0, 1000);
        const nextRow = cellRect(10, 1000);
        expect(nextRow.y).toBeLessThan(first.height);
    });
});
