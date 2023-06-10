import { ArgumentError } from "../../../util/errors";
import { VotesSubcollection } from "../votes/VotesSubcollection";

interface DeleteVote {
  voteId?: string;
  userId?: string;
  proposalId: string;
}

export const deleteVote = async ({
  voteId,
  userId,
  proposalId,
}: DeleteVote) => {
  if (!proposalId) throw new ArgumentError("proposalId", proposalId);
  if (!userId && !voteId)
    throw new ArgumentError("userId or voteId", { voteId, userId });

  logger.notice(`Deleting vote with ID: ${voteId}`, { voteId, proposalId });

  if (voteId)
    (await VotesSubcollection(proposalId).doc(voteId).get()).ref.delete();
  else
    (
      await VotesSubcollection(proposalId).where("voterId", "==", userId).get()
    ).docs[0]?.ref.delete();
};
