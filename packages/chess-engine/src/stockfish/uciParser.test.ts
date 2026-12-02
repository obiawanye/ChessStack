import { describe, expect, it } from 'vitest';
import { parseBestMove, parseInfoLine } from './uciParser';

describe('Stockfish terminal position output', () => {
  it('distinguishes no legal move from a malformed bestmove line', () => {
    expect(parseBestMove('bestmove (none)')).toBeNull();
    expect(parseBestMove('bestmove 0000')).toBeNull();
    expect(parseBestMove('bestmove')).toBeUndefined();
  });

  it('parses a terminal mate evaluation without a principal variation', () => {
    expect(parseInfoLine('info depth 0 score mate 0')).toMatchObject({
      depth: 0,
      evaluation: { type: 'mate', value: 0 },
      principalVariation: [],
    });
  });
});
