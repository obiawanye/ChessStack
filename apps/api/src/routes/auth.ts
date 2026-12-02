import { Router } from 'express';
import argon2 from 'argon2';
import { z } from 'zod';
import { clearSessionCookie, requireAuth, setSessionCookie } from '../auth';
import { db } from '../db';
import { ApiError } from '../errors';
import { loginRateLimit, registrationRateLimit } from '../middleware/auth-rate-limit.middleware';

const router = Router();

const credentialsSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
});

const registrationSchema = credentialsSchema.extend({
  displayName: z.string().trim().min(1).max(80).optional(),
});

function publicUser(user: {
  id: string;
  email: string;
  displayName: string | null;
  settings: { theme: string; accent: string } | null;
}) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    settings: user.settings,
  };
}

async function loadUser(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      displayName: true,
      settings: { select: { theme: true, accent: true } },
    },
  });
}

router.post('/register', registrationRateLimit, async (request, response) => {
  const parsed = registrationSchema.safeParse(request.body);
  if (!parsed.success) {
    throw parsed.error;
  }

  const email = parsed.data.email.toLowerCase();
  try {
    const user = await db.user.create({
      data: {
        email,
        displayName: parsed.data.displayName,
        passwordHash: await argon2.hash(parsed.data.password),
        settings: { create: {} },
      },
      select: {
        id: true,
        email: true,
        displayName: true,
        settings: { select: { theme: true, accent: true } },
      },
    });

    await setSessionCookie(user.id, response);
    response.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      throw new ApiError(
        409,
        'EMAIL_ALREADY_REGISTERED',
        'An account with that email already exists.',
      );
    }
    throw error;
  }
});

router.post('/login', loginRateLimit, async (request, response) => {
  const parsed = credentialsSchema.safeParse(request.body);
  if (!parsed.success) {
    throw parsed.error;
  }

  const user = await db.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
    select: { id: true, passwordHash: true },
  });
  if (!user?.passwordHash || !(await argon2.verify(user.passwordHash, parsed.data.password))) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  }

  const sessionUser = await loadUser(user.id);
  if (!sessionUser) {
    throw new ApiError(401, 'ACCOUNT_UNAVAILABLE', 'Your account is no longer available.');
  }

  await setSessionCookie(user.id, response);
  response.json({ user: publicUser(sessionUser) });
});

router.post('/logout', (_request, response) => {
  clearSessionCookie(response);
  response.status(204).end();
});

router.get('/me', requireAuth, async (_request, response) => {
  const user = await loadUser(response.locals.userId);
  if (!user) {
    throw new ApiError(401, 'ACCOUNT_UNAVAILABLE', 'Your account is no longer available.');
  }
  response.json({ user: publicUser(user) });
});

export default router;
