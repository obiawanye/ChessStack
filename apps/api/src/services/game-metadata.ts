import type { PgnResult } from '@chessstack/chess-engine';

export interface GameMetadata {
  white: string | null;
  black: string | null;
  result: PgnResult;
  playedAt: Date | null;
}

function headerName(value: string | undefined) {
  const name = value?.trim();
  return name && name !== '?' && name !== '??' ? name : null;
}

function parsePlayedAt(value: string | undefined) {
  const match = value?.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1000) {
    return null;
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function extractGameMetadata(
  headers: Record<string, string>,
  result: PgnResult,
): GameMetadata {
  return {
    white: headerName(headers.White),
    black: headerName(headers.Black),
    result,
    playedAt: parsePlayedAt(headers.Date),
  };
}
