import { describe, expect, it } from 'vitest';
import { createGame, selectTile } from './game';
import { generateBoard } from './generator';
import { getAvailablePairs } from './rules';
import { replayAndValidateGame } from './replay';
import type { Tile } from './types';

describe('Mahjong engine', () => {
  it('generates the same board for the same seed', () => {
    expect(generateBoard({ seed: 'raya-test-seed', level: 1 }))
      .toEqual(generateBoard({ seed: 'raya-test-seed', level: 1 }));
  });

  it('creates 36 tiles in matching product pairs for level one', () => {
    const board = generateBoard({ seed: 'raya-pairs-test', level: 1 });
    const counts = new Map<number, number>();
    for (const tile of board) counts.set(tile.productId, (counts.get(tile.productId) ?? 0) + 1);

    expect(board).toHaveLength(36);
    expect(new Set(board.map((tile) => tile.id)).size).toBe(36);
    expect([...counts.values()].every((count) => count === 2)).toBe(true);
  });

  it('recognizes two open matching tiles as a playable pair', () => {
    const tiles: Tile[] = [
      { id: 'left', productId: 4, x: 0, y: 0, z: 0, isRemoved: false },
      { id: 'right', productId: 4, x: 1, y: 0, z: 0, isRemoved: false },
    ];

    expect(getAvailablePairs(tiles)).toHaveLength(1);
  });

  it('removes a matched pair and awards points', () => {
    const state = createGame('raya-match-test', 1);
    const pair = getAvailablePairs(state.tiles)[0];
    expect(pair).toBeDefined();
    const first = selectTile(state, pair[0].id, state.startTime + 100);
    const result = selectTile(first.state, pair[1].id, state.startTime + 500);

    expect(result.action).toBe('matched');
    expect(result.state.pairsRemaining).toBe(state.pairsRemaining - 1);
    expect(result.state.score).toBeGreaterThan(0);
  });

  it('accepts a complete legal replay and rejects a replay that skips pairs', () => {
    const seed = 'raya-replay-test';
    const tiles = generateBoard({ seed, level: 1 });
    const moves = [];
    let elapsed = 1000;

    while (tiles.some((tile) => !tile.isRemoved)) {
      const pair = getAvailablePairs(tiles)[0];
      expect(pair, 'the generated board should always have a playable pair').toBeDefined();
      elapsed += 500;
      moves.push({
        t: elapsed,
        tileId1: pair[0].id,
        tileId2: pair[1].id,
        productId: pair[0].productId,
      });
      pair[0].isRemoved = true;
      pair[1].isRemoved = true;
    }

    const complete = replayAndValidateGame({ seed, level: 1, moves, durationMs: 30_000 });
    const incomplete = replayAndValidateGame({ seed, level: 1, moves: moves.slice(0, -1), durationMs: 30_000 });

    expect(complete.valid).toBe(true);
    expect(complete.pairsCompleted).toBe(complete.totalPairs);
    expect(incomplete.valid).toBe(false);
    expect(incomplete.pairsCompleted).toBeLessThan(incomplete.totalPairs);
  });
});
