-- Remove email-verification and password-reset data without changing users or games.
DROP TABLE "EmailVerificationToken";
DROP TABLE "PasswordResetToken";

ALTER TABLE "User"
DROP COLUMN "emailVerifiedAt",
DROP COLUMN "sessionVersion";
