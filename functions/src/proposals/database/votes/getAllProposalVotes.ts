import { firestore } from "firebase-admin";

import { VotesCollection } from "../index";
import { IVote } from "../../../shared/interfaces/IVote";

/**
 * Returns array of all votes casted to the proposal
 *
 * @param proposalId - The ID of the proposal for witch we want to retrieve the proposals
 */
export const getAllProposalVotes = async (
  proposalId: string
): Promise<IVote[]> => {
  const votes = (await VotesCollection.where(
    "proposalId",
    "==",
    proposalId
  ).get()) as firestore.QuerySnapshot<IVote>;

  return votes.docs.map((x) => x.data());
};
