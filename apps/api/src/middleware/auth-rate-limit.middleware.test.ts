import assert from 'node:assert/strict';
import test from 'node:test';
import express from 'express';
import {
  analysisRateLimit,
  loginRateLimit,
  registrationRateLimit,
} from './auth-rate-limit.middleware';

async function checkLimit(
  middleware: typeof loginRateLimit,
  allowedRequests: number,
  expectedMessage: string,
) {
  const app = express();
  app.post('/auth', middleware, (_request, response) => {
    response.status(204).end();
  });
  const server = app.listen(0, '127.0.0.1');

  try {
    await new Promise<void>((resolve, reject) => {
      server.once('listening', resolve);
      server.once('error', reject);
    });
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const url = `http://127.0.0.1:${address.port}/auth`;

    for (let attempt = 0; attempt < allowedRequests; attempt += 1) {
      const response = await fetch(url, { method: 'POST' });
      assert.equal(response.status, 204);
    }

    const limited = await fetch(url, { method: 'POST' });
    assert.equal(limited.status, 429);
    assert.deepEqual(await limited.json(), {
      success: false,
      error: { code: 'RATE_LIMITED', message: expectedMessage },
    });
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test('limits registration requests by IP', async () => {
  await checkLimit(
    registrationRateLimit,
    5,
    'Too many registration attempts. Please try again later.',
  );
});

test('limits login requests by IP', async () => {
  await checkLimit(loginRateLimit, 10, 'Too many login attempts. Please try again later.');
});

test('limits public analysis requests by IP', async () => {
  await checkLimit(analysisRateLimit, 10, 'Too many analysis requests. Please try again later.');
});
