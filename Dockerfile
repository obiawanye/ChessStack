ARG DEPLOY_PLATFORM=linux/amd64

# The pinned Stockfish release is x86-64; keep every stage on that architecture.
FROM --platform=${DEPLOY_PLATFORM} debian:bookworm-slim AS stockfish

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl gzip tar \
    && rm -rf /var/lib/apt/lists/*

RUN curl --fail --silent --show-error --location \
      https://github.com/official-stockfish/Stockfish/releases/download/sf_19/stockfish-linux-x86-64-universal.tar.gz \
      --output /tmp/stockfish.tar.gz \
    && echo "9defc0d4e55d49c65a6d042f3e571a39fcea499ade6dbe741b53b8c65e03611f  /tmp/stockfish.tar.gz" \
      | sha256sum --check --status \
    && tar -xzf /tmp/stockfish.tar.gz -C /tmp \
    && install -D -m 755 /tmp/stockfish/stockfish-linux-x86-64-universal /out/usr/local/bin/stockfish \
    && install -D -m 644 /tmp/stockfish/Copying.txt /out/usr/share/licenses/stockfish/Copying.txt \
    && rm -rf /tmp/stockfish /tmp/stockfish.tar.gz

FROM --platform=${DEPLOY_PLATFORM} node:22-bookworm-slim AS build

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/mobile/package.json ./apps/mobile/package.json
COPY apps/web/package.json ./apps/web/package.json
COPY packages/chess-engine/package.json ./packages/chess-engine/package.json
COPY packages/shared/package.json ./packages/shared/package.json

RUN npm ci

COPY . .

RUN npm run build --workspace=@chessstack/chess-engine \
    && DATABASE_URL=postgresql://build:build@localhost:5432/chessstack \
      npm run prisma:generate --workspace=@chessstack/api \
    && npm run build --workspace=@chessstack/api \
    && npm prune --omit=dev

FROM --platform=${DEPLOY_PLATFORM} node:22-bookworm-slim AS runtime

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
ENV STOCKFISH_PATH=/usr/local/bin/stockfish
ENV PORT=4000

COPY --from=stockfish /out/usr/local/bin/stockfish /usr/local/bin/stockfish
COPY --from=stockfish /out/usr/share/licenses/stockfish/Copying.txt /usr/share/licenses/stockfish/Copying.txt
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/prisma7.config.ts ./apps/api/prisma7.config.ts
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/packages/chess-engine/package.json ./packages/chess-engine/package.json
COPY --from=build /app/packages/chess-engine/dist ./packages/chess-engine/dist
COPY --from=build /app/node_modules ./node_modules

EXPOSE 4000

CMD ["node", "apps/api/dist/server.js"]
