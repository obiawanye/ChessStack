import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError } from '../errors';
import { parseGamePgn } from '../services/analysis.service';
import { analysisSchema, MAX_ANALYSIS_DEPTH, MAX_PGN_LENGTH } from './analysis.schema';

test('applies the default analysis depth to a valid PGN', () => {
  const result = analysisSchema.parse({ pgn: '  1. e4 e5  ' });

  assert.deepEqual(result, { pgn: '1. e4 e5', depth: 15 });
});

test('rejects PGNs and analysis depths beyond the configured resource limits', () => {
  assert.equal(analysisSchema.safeParse({ pgn: 'x'.repeat(MAX_PGN_LENGTH + 1) }).success, false);
  assert.equal(
    analysisSchema.safeParse({ pgn: '1. e4', depth: MAX_ANALYSIS_DEPTH + 1 }).success,
    false,
  );
});

test('turns malformed PGNs into a client validation error', () => {
  assert.throws(
    () => parseGamePgn('1. e5'),
    (error: unknown) =>
      error instanceof ApiError && error.statusCode === 400 && error.code === 'INVALID_PGN',
  );
});
