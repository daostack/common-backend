import admin, { firestore } from 'firebase-admin';
import Transaction = admin.firestore.Transaction;

import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { WithRequired } from '../../../shared/types/WithRequired';
import { getProposal } from './';
import { ProposalsCollection } from '../';

type IdentifiablePartialProposal = WithRequired<Partial<Proposal>, 'id'>;

/**
 * Updates the proposal in the backing store
 *
 * @param proposal - The updated proposal
 */
export const updateProposal = async (
    proposal: WithRequired<Proposal, 'id'> | Proposal
): Promise<WithRequired<Proposal, 'id'>> => {
    await getProposal(proposal.id); // Will automatically throw a NotFoundError(...) if doesn't exist

    const proposalDoc = {
        ...proposal,
        updatedAt: firestore.Timestamp.now(),
    };

    await ProposalsCollection
        .doc(proposalDoc.id)
        .update(proposalDoc);

    return proposalDoc;
};

/**
 * Updates the proposal in the scope of transaction
 *
 * @param transaction - The transactional scope
 * @param proposal - The updated proposal properties (must have the ID)
 */
export const updateProposalTransactional = async (
    transaction: Transaction,
    proposal: IdentifiablePartialProposal,
): Promise<IdentifiablePartialProposal> => {
    const updatedProposal = {
        ...proposal,
        updatedAt: firestore.Timestamp.now(),
    };

    await transaction.update(ProposalsCollection.doc(proposal.id), proposal);

    return updatedProposal;
};
