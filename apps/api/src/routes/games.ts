import { Router } from 'express';
import { requireAuth } from '../auth';
import { ApiError } from '../errors';
import {
  createGameReview,
  deleteUserGame,
  getUserGame,
  listUserGames,
} from '../services/game-review.service';
import { analysisSchema } from '../validators/analysis.schema';
import { gameHistoryQuerySchema, gameIdParamsSchema } from '../validators/games.schema';

const router = Router();

router.post('/', requireAuth, async (request, response) => {
  const input = analysisSchema.parse(request.body);
  const game = await createGameReview({
    userId: response.locals.userId,
    pgn: input.pgn,
    depth: input.depth,
  });
  response.status(201).json({ game });
});

router.get('/', requireAuth, async (request, response) => {
  const { limit } = gameHistoryQuerySchema.parse(request.query);
  const games = await listUserGames(response.locals.userId, limit);
  response.json({ games });
});

router.get('/:id', requireAuth, async (request, response) => {
  const { id } = gameIdParamsSchema.parse(request.params);
  const game = await getUserGame(response.locals.userId, id);
  if (!game) {
    throw new ApiError(404, 'GAME_NOT_FOUND', 'Game not found.');
  }
  response.json({ game });
});

router.delete('/:id', requireAuth, async (request, response) => {
  const { id } = gameIdParamsSchema.parse(request.params);
  const deleted = await deleteUserGame(response.locals.userId, id);
  if (!deleted) {
    throw new ApiError(404, 'GAME_NOT_FOUND', 'Game not found.');
  }
  response.status(204).end();
});

export default router;
