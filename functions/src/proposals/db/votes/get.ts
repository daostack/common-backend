import { Transaction } from "firebase-admin/firestore";
import { Vote } from "../../../shared/interfaces";
import { ArgumentError, CommonError } from "../../../util/errors";
import { VotesSubcollection } from "../votes/VotesSubcollection";

interface GetVote {
  proposalId: string;
  userId?: string;
  voteId?: string;
}

async function getVote(payload: GetVote, throws: true): Promise<Vote | never>;
async function getVote(
  payload: GetVote,
  throws: false
): Promise<Vote | undefined>;
async function getVote(payload: GetVote, throws: boolean) {
  const { proposalId, userId, voteId } = payload;

  if (!proposalId) throw new ArgumentError("proposalId", proposalId);
  if (!userId && !voteId)
    throw new ArgumentError("userId and voteId", { voteId, userId });

  let vote;

  if (voteId)
    vote = (await VotesSubcollection(proposalId).doc(voteId).get()).data();
  else
    vote = (
      await VotesSubcollection(proposalId).where("voterId", "==", userId).get()
    ).docs[0]?.data();

  if (throws === true) {
    if (vote) return vote as Vote;
    else throw new CommonError("Vote not found", payload);
  }

  return vote;
}

interface GetVoteTransactional {
  transaction: Transaction;
  voteId?: string;
  userId?: string;
  proposalId: string;
}

async function getVoteTransactional(
  payload: GetVoteTransactional,
  throws: true
): Promise<Vote | never>;
async function getVoteTransactional(
  payload: GetVoteTransactional,
  throws: false
): Promise<Vote | undefined>;
async function getVoteTransactional(
  payload: GetVoteTransactional,
  throws: boolean
) {
  const { proposalId, userId, voteId, transaction } = payload;

  if (!proposalId) throw new ArgumentError("proposalId", proposalId);
  if (!userId && !voteId)
    throw new ArgumentError("userId and voteId", { voteId, userId });

  let vote;

  if (voteId)
    vote = (
      await transaction.get(VotesSubcollection(proposalId).doc(voteId))
    ).data();
  else
    vote = (
      await transaction.get(
        VotesSubcollection(proposalId).where("voterId", "==", userId)
      )
    ).docs[0]?.data();

  if (throws === true) {
    if (vote) return vote as Vote;
    else throw new CommonError("Vote not found", payload);
  }

  return vote;
}

export { getVote, getVoteTransactional };
