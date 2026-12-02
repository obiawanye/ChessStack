import assert from 'node:assert/strict';
import { test } from 'node:test';
import { extractGameMetadata } from './game-metadata';

test('extracts player names, result, and a valid PGN date', () => {
  const metadata = extractGameMetadata(
    {
      White: '  Ada  ',
      Black: 'Grace',
      Date: '2024.02.29',
    },
    '1-0',
  );

  assert.deepEqual(metadata, {
    white: 'Ada',
    black: 'Grace',
    result: '1-0',
    playedAt: new Date('2024-02-29T00:00:00.000Z'),
  });
});

test('stores unknown players and invalid or partial dates as null', () => {
  const metadata = extractGameMetadata(
    {
      White: '?',
      Black: '??',
      Date: '2023.02.29',
    },
    '*',
  );

  assert.deepEqual(metadata, {
    white: null,
    black: null,
    result: '*',
    playedAt: null,
  });
});
