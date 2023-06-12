import { Transaction } from "firebase-admin/firestore";
import { VotesSubcollection } from "../votes/VotesSubcollection";
import { ArgumentError, NotFoundError } from "../../../util/errors";

interface GetManyVotes {
  proposalId: string;
}

export const getManyVotes = async (
  { proposalId }: GetManyVotes,
  throws = false
) => {
  if (!proposalId) throw new ArgumentError("proposalId", proposalId);

  const votes = (await VotesSubcollection(proposalId).get()).docs.map((vote) =>
    vote.data()
  );

  if (!votes.length && throws) throw new NotFoundError(proposalId, "votes");

  return votes;
};

interface GetManyVotesTransactional {
  transaction: Transaction;
  proposalId: string;
}

export const getManyVotesTransactional = async (
  { transaction, proposalId }: GetManyVotesTransactional,
  throws = false
) => {
  if (!proposalId || !transaction)
    throw new ArgumentError("transaction or proposalId", {
      transaction,
      proposalId,
    });

  const votes = (
    await transaction.get(VotesSubcollection(proposalId))
  ).docs.map((vote) => vote.data());

  if (!votes.length && throws) throw new NotFoundError(proposalId, "votes");

  return votes;
};
