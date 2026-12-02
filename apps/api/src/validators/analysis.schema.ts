import { z } from 'zod';

export const MAX_PGN_LENGTH = 100_000;
export const MAX_ANALYSIS_DEPTH = 18;

export const analysisSchema = z
  .object({
    pgn: z
      .string({
        error: 'PGN must be a string.',
      })
      .trim()
      .min(1, 'PGN cannot be empty.')
      .max(MAX_PGN_LENGTH, 'PGN cannot exceed 100,000 characters.'),

    depth: z
      .number({
        error: 'Analysis depth must be a number.',
      })
      .int('Analysis depth must be an integer.')
      .min(1, 'Analysis depth must be at least 1.')
      .max(MAX_ANALYSIS_DEPTH, `Analysis depth cannot exceed ${MAX_ANALYSIS_DEPTH}.`)
      .optional()
      .default(15),
  })
  .strict();

export type AnalysisInput = z.infer<typeof analysisSchema>;
