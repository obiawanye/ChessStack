/*
  Warnings:

  - You are about to drop the column `gameUrl` on the `Game` table. All the data in the column will be lost.
  - You are about to drop the column `provider` on the `Game` table. All the data in the column will be lost.
  - You are about to drop the column `providerGameId` on the `Game` table. All the data in the column will be lost.
  - You are about to drop the column `username` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `gamesPerSync` on the `UserSettings` table. All the data in the column will be lost.
  - You are about to drop the column `ratedGamesOnly` on the `UserSettings` table. All the data in the column will be lost.
  - You are about to drop the `ConnectedAccount` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[googleId]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Made the column `userId` on table `Game` required. This step will fail if there are existing NULL values in that column.
  - Made the column `email` on table `User` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "ConnectedAccount" DROP CONSTRAINT "ConnectedAccount_userId_fkey";

-- DropForeignKey
ALTER TABLE "Game" DROP CONSTRAINT "Game_userId_fkey";

-- DropIndex
DROP INDEX "Game_userId_provider_providerGameId_key";

-- DropIndex
DROP INDEX "User_username_key";

-- AlterTable
ALTER TABLE "Game" DROP COLUMN "gameUrl",
DROP COLUMN "provider",
DROP COLUMN "providerGameId",
ALTER COLUMN "userId" SET NOT NULL;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "username",
ADD COLUMN     "googleId" TEXT,
ALTER COLUMN "email" SET NOT NULL;

-- AlterTable
ALTER TABLE "UserSettings" DROP COLUMN "gamesPerSync",
DROP COLUMN "ratedGamesOnly";

-- DropTable
DROP TABLE "ConnectedAccount";

-- DropEnum
DROP TYPE "AccountProvider";

-- CreateIndex
CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");

-- AddForeignKey
ALTER TABLE "Game" ADD CONSTRAINT "Game_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
