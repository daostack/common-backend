import admin, { firestore } from 'firebase-admin';
import Transaction = admin.firestore.Transaction;

import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { getProposal } from './get';
import { ProposalsCollection } from './ProposalsCollection';
import { RecursivePartial } from '../../../shared/utils/RecursivePartial';


type UpdatableProposalFields = RecursivePartial<Pick<Proposal, 'votes' | 'state' | 'data' | 'approvalDate'>>


export const updateProposal = async (proposalId: string, proposalUpdate: UpdatableProposalFields) => {
    await getProposal(proposalId, true);

    const proposalDoc = { ...proposalUpdate, updatedAt: firestore.Timestamp.now(), };

    await ProposalsCollection.doc(proposalId).set(proposalDoc as Proposal, { merge: true });

    return proposalDoc;
};

/**
 * Updates the proposal in the scope of transaction
 */
export const updateProposalTransactional = async (
    transaction: Transaction,
    proposalId: string,
    proposalUpdate: UpdatableProposalFields
) => {
    const proposalDoc = {
        ...proposalUpdate,
        updatedAt: firestore.Timestamp.now(),
    };

    transaction.set<Proposal>(ProposalsCollection.doc(proposalId), proposalDoc as Proposal, { merge: true });

    return proposalDoc;
};
