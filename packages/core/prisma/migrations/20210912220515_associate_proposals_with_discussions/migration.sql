-- AlterTable
ALTER TABLE "DiscussionMessage" ADD COLUMN     "proposalId" TEXT;

-- AddForeignKey
ALTER TABLE "DiscussionMessage" ADD FOREIGN KEY ("proposalId") REFERENCES "Proposal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
