-- Add the new columns with temporary defaults so the existing rows
-- (uploaded before these fields existed) remain valid.
ALTER TABLE "Document" ADD COLUMN     "mimeType" TEXT NOT NULL DEFAULT 'application/octet-stream',
ADD COLUMN     "originalName" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "size" INTEGER NOT NULL DEFAULT 0;

-- Backfill: for old rows the original name is the only name we have.
UPDATE "Document" SET "originalName" = "filename" WHERE "originalName" = '';

-- Drop the temporary defaults: from now on every insert must provide
-- real values, matching the Prisma schema (no @default on these fields).
ALTER TABLE "Document" ALTER COLUMN "mimeType" DROP DEFAULT,
ALTER COLUMN "originalName" DROP DEFAULT,
ALTER COLUMN "size" DROP DEFAULT;
