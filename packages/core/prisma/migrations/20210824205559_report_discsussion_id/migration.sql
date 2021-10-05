-- AlterEnum
ALTER TYPE "EventType" ADD VALUE 'DiscussionVisibilityChanged';

-- AlterTable
ALTER TABLE "Report" ADD COLUMN     "discussionId" TEXT;

-- AddForeignKey
ALTER TABLE "Report" ADD FOREIGN KEY ("discussionId") REFERENCES "Discussion"("id") ON DELETE SET NULL ON UPDATE CASCADE;
