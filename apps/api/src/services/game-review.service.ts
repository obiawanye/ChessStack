import { runGameAnalysis } from './analysis.service';
import { db } from '../db';
import { extractGameMetadata } from './game-metadata';

export interface CreateGameReviewInput {
  userId: string;
  pgn: string;
  depth: number;
}

export async function createGameReview(input: CreateGameReviewInput) {
  const { parsedGame, analysis } = await runGameAnalysis({
    pgn: input.pgn,
    depth: input.depth,
  });
  const metadata = extractGameMetadata(parsedGame.headers, parsedGame.result);

  return db.$transaction(async (transaction) => {
    const game = await transaction.game.create({
      data: {
        userId: input.userId,
        pgn: input.pgn,
        ...metadata,
      },
    });

    const storedAnalysis = await transaction.analysis.create({
      data: {
        gameId: game.id,
        depth: analysis.depth,
        initialEvaluation: analysis.initialEvaluation.value,
        finalEvaluation: analysis.finalEvaluation.value,
        whiteAccuracy: analysis.accuracy.white.accuracy,
        blackAccuracy: analysis.accuracy.black.accuracy,
        totalPositionsAnalysed: analysis.totalPositionsAnalysed,
        moves: {
          create: analysis.moves.map((move) => ({
            ply: move.ply,
            color: move.color,
            san: move.san,
            lan: move.lan,
            from: move.from,
            to: move.to,
            bestMove: move.bestMove,
            beforeEvaluation: move.beforeEvaluation.value,
            afterEvaluation: move.afterEvaluation.value,
            bestMoveEvaluation: move.bestMoveEvaluation.value,
            centipawnLoss: move.centipawnLoss,
            classification: move.classification,
            principalVariation: move.principalVariation,
          })),
        },
      },
      include: { moves: { orderBy: { ply: 'asc' } } },
    });

    return { ...game, analysis: storedAnalysis };
  });
}

export async function listUserGames(userId: string, limit: number) {
  return db.game.findMany({
    where: { userId },
    orderBy: [{ playedAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }],
    take: limit,
    select: {
      id: true,
      white: true,
      black: true,
      result: true,
      playedAt: true,
      createdAt: true,
      analyses: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          depth: true,
          initialEvaluation: true,
          finalEvaluation: true,
          whiteAccuracy: true,
          blackAccuracy: true,
          totalPositionsAnalysed: true,
          createdAt: true,
        },
      },
    },
  });
}

export async function getUserGame(userId: string, gameId: string) {
  return db.game.findFirst({
    where: { id: gameId, userId },
    include: {
      analyses: {
        orderBy: { createdAt: 'desc' },
        include: { moves: { orderBy: { ply: 'asc' } } },
      },
    },
  });
}

export async function deleteUserGame(userId: string, gameId: string) {
  const result = await db.game.deleteMany({ where: { id: gameId, userId } });
  return result.count > 0;
}
