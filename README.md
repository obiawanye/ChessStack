# ChessStack

**Understand every move.**

ChessStack is a cross-platform chess game analysis application that helps players understand their games through detailed Stockfish-powered analysis.

Authenticated users can submit PGNs directly, receive move-by-move analysis, and save games to revisit later.

## Platforms

- Web: React + TypeScript
- Android: React Native + Kotlin
- iOS: React Native + Swift

## Technology Stack

| Component       | Technology                      |
| --------------- | ------------------------------- |
| Web             | React, TypeScript, Tailwind CSS |
| Mobile          | React Native, Expo, TypeScript  |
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
  mobile/              # React Native application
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

## Core Features

1. Stockfish analysis of submitted chess games.
2. Email/password authentication with authenticated sessions.
3. PGN game review with saved history, detailed analysis, retrieval, and deletion.

The web PGN viewer uses [`chess.js`](https://github.com/jhlywa/chess.js), an open-source
TypeScript chess rules and PGN library (BSD-2-Clause). The board UI is rendered by ChessStack.

## Platforms Supported

- Web
- iOS
- Android

## License

Copyright (c) 2026 Obichukwu Awanye and Mustapha Abba. All rights reserved.

This source code and all related files are confidential and proprietary.

Unauthorized copying, modification, distribution, or commercial exploitation of this software, via any medium, is strictly prohibited.

Use, modification, or monetization of this code is permitted only under explicit, written authorization from the copyright holders.

## Developers

- Obichukwu Awanye
- Mustapha Abba
