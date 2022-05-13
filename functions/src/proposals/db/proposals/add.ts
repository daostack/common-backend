import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;
import { v4 } from 'uuid';

import { Proposal } from '../../../shared/interfaces/proposals/Proposal';

import { ProposalsCollection } from '../';
import { BaseEntity } from '../../../shared/interfaces';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { MODERATION_FLAGS } from '../../../shared/enums/MODERATION_FLAGS'


type OmittedConstantProposalKeys = Omit<Proposal, keyof BaseEntity | 'votes' | 'state' | 'approvalDate' | 'moderation'>

export const addProposal = async (proposal: OmittedConstantProposalKeys) => {
    const id = v4();

    const proposalDoc = {
        id,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        approvalDate: null,
        votes: {
            circles: {},
            totalWeightedApproved: 0,
            totalWeightedAbstained: 0,
            totalWeightedRejected: 0,
            collection: null
        },
        moderation: {
            flag: MODERATION_FLAGS.visible,
            reasons: [],
            moderatorNote: null,
            updatedAt: null,
            moderator: [],
            reporter: null
        },
        state: PROPOSAL_STATE.COUNTDOWN,
        ...proposal
    } as Proposal;


    await ProposalsCollection.doc(id).set(proposalDoc);

    return proposalDoc;
};
