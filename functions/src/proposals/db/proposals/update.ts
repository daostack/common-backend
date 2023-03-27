import { Timestamp } from 'firebase-admin/firestore';

import { Proposal } from '../../../shared/interfaces/proposals/Proposal';
import { getProposal } from './get';
import { ProposalsCollection } from './ProposalsCollection';
import { RecursivePartial } from '../../../shared/utils/RecursivePartial';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


type UpdatableProposalFields = RecursivePartial<Pick<Proposal, 'votes' | 'state' | 'data' | 'approvalDate' | 'updatedAt'>>


export const updateProposal = async (proposalId: string, proposalUpdate: UpdatableProposalFields, manager?: TransactionManager) => {
    await getProposal(proposalId, true);

    const proposalDoc = { ...proposalUpdate, updatedAt: Timestamp.now(), };

    if (manager) {
        manager.set(ProposalsCollection.doc(proposalId), proposalDoc, { merge: true })
    } else {
        await ProposalsCollection.doc(proposalId).set(proposalDoc as Proposal, { merge: true });
    }

    return proposalDoc;
};