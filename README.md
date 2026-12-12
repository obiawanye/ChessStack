# ChessStack

**Understand every move.**

ChessStack is a cross-platform chess game analysis application that helps players understand their games through detailed Stockfish-powered analysis.

Anyone can submit a PGN for move-by-move analysis. Sign-in is only required to save games and revisit them later.

## Platforms

- Web: React + TypeScript

## Technology Stack

| Component       | Technology                      |
| --------------- | ------------------------------- |
| Web             | React, TypeScript, Tailwind CSS |
| Backend         | Node.js, Express.js, TypeScript |
| Database        | PostgreSQL                      |
| ORM             | Prisma                          |
| Chess Engine    | Stockfish                       |
| Chess Logic     | chess.js                        |
| Package Manager | npm workspaces                  |

## Repository Structure

```text
apps/
  web/                 # Web application
  api/                 # Backend API

packages/
  shared/              # Shared types and schemas
  chess-engine/        # Chess analysis utilities

docs/                  # Project documentation
```

## Development

### Prerequisites

- Node.js 22
- npm
- Git

### Installation

```bash
git clone YOUR_REPOSITORY_URL
cd ChessStack
npm install
```

### Authentication and game review

The API stores user accounts, PGNs, and Stockfish analysis in PostgreSQL. Start the local
database with `docker compose up -d postgres`, copy `apps/api/.env.example` to
`apps/api/.env`, and set a unique `JWT_ACCESS_SECRET`. Then run:

```bash
npm run prisma:generate --workspace=@chessstack/api
npm run prisma:migrate --workspace=@chessstack/api
npm run dev --workspace=@chessstack/api
npm run dev --workspace=@chessstack/web
```

The API provides email/password registration and login, cookie-backed sessions, PGN analysis
and persistence, and authenticated game history. Registration and login attempts are rate-limited
by IP. Chess.com and Lichess account linking and game synchronization are not part of the MVP.

## Deployment

The web app is deployed to Vercel and the API plus PostgreSQL to Railway. Keep the repository
root as the project root on both platforms; Vercel uses [`vercel.json`](./vercel.json), and Railway
automatically builds the root [`Dockerfile`](./Dockerfile).

### Railway API

1. Create a Railway PostgreSQL service and an API service connected to this repository.
2. In the API service, set `DATABASE_URL` to a reference to the PostgreSQL service's
   `DATABASE_URL`, and set:
   - `NODE_ENV=production`
   - `JWT_ACCESS_SECRET` to a unique secret (generate one locally with
     `openssl rand -base64 48`; never commit it)
   - `CORS_ORIGIN` to the exact Vercel site origin, without a trailing slash. Multiple exact
     origins can be comma-separated.
3. Configure the service's **Pre-deploy Command** as
   `npm run prisma:migrate:deploy --workspace=@chessstack/api`. This applies checked-in
   migrations before each deployment; do not use `prisma migrate dev` in production.
4. Set the service's **Healthcheck Path** to `/api/v1/health`, generate a public domain, and
   verify it at `https://<api-domain>/api/v1/health`.

The Railway image includes the x86-64 Stockfish 19 universal binary, pinned to its official
release checksum. Its GPL license is included in the image at
`/usr/share/licenses/stockfish/Copying.txt`; the corresponding source is available from the
[official Stockfish repository](https://github.com/official-stockfish/Stockfish/tree/sf_19).

### Vercel web app

1. Import the same repository into Vercel and leave **Root Directory** at the repository root.
   The Vercel config builds the `@chessstack/web` workspace and includes SPA route fallback.
2. Set `VITE_API_BASE_URL` for Production and Preview to
   `https://<api-domain>/api/v1` (no trailing slash). This is a public URL, not a secret.
3. Add the exact Vercel origin(s) to Railway's `CORS_ORIGIN` value and redeploy the API when
   those origins change. Vercel preview URLs need to be explicitly allowed if you want to test
   authenticated requests from them.

The API enables credentialed CORS and secure cross-site session cookies in production. For the
most reliable browser cookie behavior, use custom web and API domains under the same parent
domain. Keep `DATABASE_URL` and `JWT_ACCESS_SECRET` only in Railway's environment variables;
never add them to Vercel or the client-side `VITE_*` environment.

## Core Features

1. Stockfish analysis of submitted chess games.
2. Email/password authentication with authenticated sessions.
3. PGN game review with saved history, detailed analysis, retrieval, and deletion.

The web PGN viewer uses [`chess.js`](https://github.com/jhlywa/chess.js), an open-source
TypeScript chess rules and PGN library (BSD-2-Clause). The board UI is rendered by ChessStack.

## Platforms Supported

- Web

## License

Copyright © 2026 Obichukwu Awanye and Mustapha Abba. All rights reserved.

This source code and all related files are confidential and proprietary.

Unauthorized copying, modification, distribution, or commercial exploitation of this software, via any medium, is strictly prohibited.

Use, modification, or monetization of this code is permitted only under explicit, written authorization from the copyright holders.

## Developers

- Obichukwu Awanye
- Mustapha Abba
