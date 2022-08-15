import { firestore } from "firebase-admin";
import { VotesSubcollection } from ".";
import { ArgumentError, NotFoundError } from "../../../util/errors";

interface GetManyVotesTransactional {
    transaction: firestore.Transaction,
    proposalId: string
}

export const getManyVotesTransactional = async ({ transaction, proposalId }: GetManyVotesTransactional, throws = false) => {
    if (!proposalId || !transaction)
        throw new ArgumentError('transaction or proposalId', { transaction, proposalId });

    const votes = (await transaction.get(VotesSubcollection(proposalId))).docs.map(vote => vote.data());

    if (!votes.length && throws) throw new NotFoundError(proposalId, 'votes');

    return votes;
};
