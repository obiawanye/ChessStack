import { z } from 'zod';

export const gameHistoryQuerySchema = z
  .object({
    limit: z.coerce.number().int().min(1).max(100).default(50),
  })
  .strict();

export const gameIdParamsSchema = z
  .object({
    id: z.string().min(1).max(64),
  })
  .strict();
