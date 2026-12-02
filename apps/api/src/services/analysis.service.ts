import { analyseGame } from '@chessstack/chess-engine';
import { parsePgn } from '@chessstack/chess-engine';
import type { GameAnalysis, ParsedPgn } from '@chessstack/chess-engine';
import { ApiError } from '../errors';
import { MAX_ANALYSIS_DEPTH, MAX_PGN_LENGTH } from '../validators/analysis.schema';

const MAX_ANALYSED_PLIES = 300;

export function parseGamePgn(pgn: string): ParsedPgn {
  if (pgn.length > MAX_PGN_LENGTH) {
    throw new ApiError(400, 'PGN_TOO_LARGE', 'PGN cannot exceed 100,000 characters.');
  }

  let parsedGame: ParsedPgn;
  try {
    parsedGame = parsePgn(pgn);
  } catch {
    throw new ApiError(400, 'INVALID_PGN', 'PGN is invalid or could not be parsed.');
  }

  if (parsedGame.moves.length > MAX_ANALYSED_PLIES) {
    throw new ApiError(400, 'GAME_TOO_LONG', `Games cannot exceed ${MAX_ANALYSED_PLIES} plies.`);
  }

  return parsedGame;
}

export interface AnalyseGameInput {
  pgn: string;
  depth?: number;
}

export interface ParsedGameAnalysis {
  parsedGame: ParsedPgn;
  analysis: GameAnalysis;
}

export async function runGameAnalysis(input: AnalyseGameInput): Promise<ParsedGameAnalysis> {
  const parsedGame = parseGamePgn(input.pgn);

  const depth = input.depth ?? 15;
  if (!Number.isInteger(depth) || depth < 1 || depth > MAX_ANALYSIS_DEPTH) {
    throw new ApiError(
      400,
      'INVALID_ANALYSIS_DEPTH',
      `Analysis depth must be between 1 and ${MAX_ANALYSIS_DEPTH}.`,
    );
  }

  const analysis = await analyseGame(input.pgn, {
    depth,
    threads: 2,
    hash: 128,
  });
  return { parsedGame, analysis };
}
