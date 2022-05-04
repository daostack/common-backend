import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;
import { v4 } from 'uuid';

import { Proposal } from '../../../shared/interfaces/proposals/Proposal';

import { ProposalsCollection } from '../';
import { BaseEntity } from '../../../shared/interfaces';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';

type OmittedConstantProposalKeys = Omit<Proposal, keyof BaseEntity | 'votes' | 'state' | 'approvalDate'>

export const addProposal = async (proposal: OmittedConstantProposalKeys) => {
    const id = v4();

    const proposalDoc = {
        id,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        approvalDate: null,
        votes: {
            for: 0,
            against: 0,
            abstained: 0,
            collection: null
        },
        state: PROPOSAL_STATE.COUNTDOWN,
        ...proposal
    } as Proposal;


    await ProposalsCollection.doc(id).set(proposalDoc);

    return proposalDoc;
};
