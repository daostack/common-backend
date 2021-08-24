-- AlterEnum
ALTER TYPE "ReportType" ADD VALUE 'DiscussionReport';

-- AlterTable
ALTER TABLE "Discussion" ADD COLUMN     "flag" "ReportFlag" NOT NULL DEFAULT E'Clear';
