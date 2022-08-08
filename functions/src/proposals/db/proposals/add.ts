import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;
import { v4 } from 'uuid';

import { Proposal } from '../../../shared/interfaces/proposals/Proposal';

import { ProposalsCollection } from '../';
import { BaseEntity } from '../../../shared/interfaces';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { MODERATION_FLAGS } from '../../../shared/enums/MODERATION_FLAGS'
import { calculateTotalMembersWithVotingRights } from '../../business/proposals/calculateTotalMembersWithVotingRights';


export type OmittedConstantProposalKeys = Omit<Proposal, keyof BaseEntity | 'votes' | 'state' | 'approvalDate' | 'moderation' | 'messageCount'>

export const addProposal = async (proposal: OmittedConstantProposalKeys) => {
    const id = v4();

    const totalMembersWithVotingRight = await calculateTotalMembersWithVotingRights(proposal, proposal.data.args.commonId)

    const proposalDoc = {
        id,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        approvalDate: null,
        messageCount: 0,
        votes: {
            circles: {},
            weightedApproved: 0,
            weightedAbstained: 0,
            weightedRejected: 0,
            total: 0,
            abstained: 0,
            approved: 0,
            rejected: 0,
            totalMembersWithVotingRight
        },
        moderation: {
            flag: MODERATION_FLAGS.visible,
            reasons: [],
            moderatorNote: null,
            updatedAt: null,
            moderator: [],
            reporter: null
        },
        state: proposal.global.discussionDuration ? PROPOSAL_STATE.DISCUSSION : PROPOSAL_STATE.VOTING,
        ...proposal
    } as Proposal;


    await ProposalsCollection.doc(id).set(proposalDoc);

    return proposalDoc;
};
