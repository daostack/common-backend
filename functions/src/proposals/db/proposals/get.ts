import { firestore } from 'firebase-admin';
import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { ProposalsCollection } from '../';
import { ArgumentError, NotFoundError } from '../../../util/errors';

/**
 * Gets proposal by id
 *
 * @param proposalId - The ID of the proposal, that you want to find
 * @param throwErr - Whether error is thrown if the vote is not found
 *
 * @throws { ArgumentError } - If the proposalId param is with falsy value
 * @throws { NotFoundError } - If the proposal is not found
 *
 * @returns - The found proposal
 */
export const getProposal = async (proposalId: string, throwErr = true): Promise<Proposal> => {
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);

    const proposal = (await ProposalsCollection.doc(proposalId).get()).data();

    if (!proposal && throwErr) throw new NotFoundError(proposalId, 'proposal');

    return proposal;
};

/**
 * Get proposal by it with transactional safety
 *
 * @param transaction - The current transaction
 * @param proposalId - The ID of the proposal, that we want
 *
 * @returns - The found proposal
 */
export const getProposalTransactional = async (transaction: firestore.Transaction, proposalId: string, throws = false): Promise<Proposal> => {
    if (!proposalId) throw new ArgumentError('proposalId', proposalId);

    const proposal = (await transaction.get(ProposalsCollection.doc(proposalId))).data();

    if (!proposal && throws) throw new NotFoundError(proposalId, 'proposal');

    return proposal;
};
