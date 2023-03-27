import { Timestamp } from 'firebase-admin/firestore';
import { v4 } from 'uuid';

import { Proposal } from '../../../shared/interfaces/proposals/Proposal';

import { ProposalsCollection } from './ProposalsCollection';
import { BaseEntity } from '../../../shared/interfaces';
import { PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { MODERATION_FLAGS } from '../../../shared/enums/MODERATION_FLAGS'
import { calculateTotalMembersWithVotingRights } from '../../business/proposals/calculateTotalMembersWithVotingRights';
import { discussionDb } from '../../../discussion/db';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


export type OmittedConstantProposalKeys = Omit<Proposal, keyof BaseEntity | 'votes' | 'state' | 'approvalDate' | 'moderation' | 'messageCount' | 'discussionId'>

export const addProposal = async (proposal: OmittedConstantProposalKeys, manager?: TransactionManager) => {
    const id = v4();

    const totalMembersWithVotingRight = await calculateTotalMembersWithVotingRights(proposal, proposal.data.args.commonId, undefined, manager)

    const discussion = await discussionDb.addDiscussion({
        title: proposal.data.args.title,
        message: proposal.data.args.description,
        ownerId: proposal.data.args.proposerId,
        commonId: proposal.data.args.commonId,
        files: proposal.data.args.files,
        images: proposal.data.args.images,
        circleVisibility: proposal.data.args.circleVisibility,
        proposalId: id
    }, manager);

    const proposalDoc = {
        id,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        approvalDate: null,
        discussionId: discussion.id,
        votes: {
            circles: {},
            weightedApproved: 0,
            weightedAbstained: 0,
            weightedRejected: 0,
            total: 0,
            abstained: 0,
            approved: 0,
            rejected: 0,
            totalMembersWithVotingRight,
            notVoted: 0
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


    if (manager) {
        manager.set(ProposalsCollection.doc(id), proposalDoc);
    } else {
        await ProposalsCollection.doc(id).set(proposalDoc);
    }

    return proposalDoc;
};
