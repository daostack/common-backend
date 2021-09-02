/*
  Warnings:

  - The values [Violance,Hate,Other] on the enum `ReportFor` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "EventType" ADD VALUE 'DiscussionMessageVisibilityChanged';
ALTER TYPE "EventType" ADD VALUE 'ProposalVisibilityChanged';

-- AlterEnum
BEGIN;
CREATE TYPE "ReportFor_new" AS ENUM ('Nudity', 'Violence', 'Harassment', 'FalseNews', 'Spam', 'HateSpeech', 'SomethingElse');
ALTER TABLE "Report" ALTER COLUMN "for" TYPE "ReportFor_new" USING ("for"::text::"ReportFor_new");
ALTER TYPE "ReportFor" RENAME TO "ReportFor_old";
ALTER TYPE "ReportFor_new" RENAME TO "ReportFor";
DROP TYPE "ReportFor_old";
COMMIT;
