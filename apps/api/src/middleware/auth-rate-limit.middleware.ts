import { rateLimit } from 'express-rate-limit';

function createRouteRateLimit(limit: number, windowMs: number, message: string) {
  return rateLimit({
    limit,
    windowMs,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message,
        },
      });
    },
  });
}

export const registrationRateLimit = createRouteRateLimit(
  5,
  60 * 60 * 1000,
  'Too many registration attempts. Please try again later.',
);

export const loginRateLimit = createRouteRateLimit(
  10,
  15 * 60 * 1000,
  'Too many login attempts. Please try again later.',
);

export const analysisRateLimit = createRouteRateLimit(
  10,
  15 * 60 * 1000,
  'Too many analysis requests. Please try again later.',
);
