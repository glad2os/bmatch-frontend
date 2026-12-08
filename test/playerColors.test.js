import {describe, expect, it} from 'vitest';
import {PLAYER_COLORS, playerColor, playerKey} from '../src/lib/game/playerColors.js';

describe('player colours', () => {
    it('gives each of the four seats its own colour', () => {
        expect(new Set([0, 1, 2, 3].map(playerColor)).size).toBe(4);
    });

    it('wraps around for extra players', () => {
        expect(playerColor(PLAYER_COLORS.length)).toBe(PLAYER_COLORS[0]);
    });

    it('keys humans and bots separately even with the same id', () => {
        expect(playerKey('Player', 1)).not.toBe(playerKey('Bot', 1));
    });
});
