/*
  Warnings:

  - A unique constraint covering the columns `[username]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Game" DROP CONSTRAINT "Game_userId_fkey";

-- AlterTable
ALTER TABLE "Game" ALTER COLUMN "provider" DROP NOT NULL,
ALTER COLUMN "providerGameId" DROP NOT NULL,
ALTER COLUMN "white" DROP NOT NULL,
ALTER COLUMN "black" DROP NOT NULL,
ALTER COLUMN "result" DROP NOT NULL,
ALTER COLUMN "userId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "username" TEXT;

-- CreateTable
CREATE TABLE "Analysis" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "depth" INTEGER NOT NULL,
    "initialEvaluation" DOUBLE PRECISION,
    "finalEvaluation" DOUBLE PRECISION,
    "whiteAccuracy" DOUBLE PRECISION,
    "blackAccuracy" DOUBLE PRECISION,
    "totalPositionsAnalysed" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Analysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnalysedMove" (
    "id" TEXT NOT NULL,
    "analysisId" TEXT NOT NULL,
    "ply" INTEGER NOT NULL,
    "color" TEXT NOT NULL,
    "san" TEXT NOT NULL,
    "lan" TEXT NOT NULL,
    "from" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    "bestMove" TEXT,
    "beforeEvaluation" DOUBLE PRECISION,
    "afterEvaluation" DOUBLE PRECISION,
    "bestMoveEvaluation" DOUBLE PRECISION,
    "centipawnLoss" INTEGER,
    "classification" TEXT,
    "principalVariation" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "AnalysedMove_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Analysis_gameId_idx" ON "Analysis"("gameId");

-- CreateIndex
CREATE INDEX "AnalysedMove_analysisId_idx" ON "AnalysedMove"("analysisId");

-- CreateIndex
CREATE UNIQUE INDEX "AnalysedMove_analysisId_ply_key" ON "AnalysedMove"("analysisId", "ply");

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- AddForeignKey
ALTER TABLE "Game" ADD CONSTRAINT "Game_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Analysis" ADD CONSTRAINT "Analysis_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnalysedMove" ADD CONSTRAINT "AnalysedMove_analysisId_fkey" FOREIGN KEY ("analysisId") REFERENCES "Analysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;
