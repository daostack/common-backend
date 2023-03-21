import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../../shared/configs/RUNTIME_OPTIONS';
import { CommonMembersSubcollectionDb } from '../../commons/db/commonMembers';
import { db } from '../../settings';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { genericWhere } from '../../util/db/genericWhere';
import { calculateTotalMembersWithVotingRights } from '../business/proposals/calculateTotalMembersWithVotingRights';
import { proposalsDb } from '../db/proposals';
import { ProposalsCollection } from '../db/proposals/ProposalsCollection';

export const onRecalculateTotalVotingPower = functions.region(...regions).runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        if (event.type === EVENT_TYPES.ASSIGN_CIRCLE_PROPOSAL_COMPLETED ||
            event.type === EVENT_TYPES.REMOVE_CIRCLE_PROPOSAL_COMPLETED ||
            event.type === EVENT_TYPES.REQUEST_TO_JOIN_COMPLETED ||
            event.type === EVENT_TYPES.COMMON_MEMBER_ADDED ||
            event.type === EVENT_TYPES.COMMON_MEMBER_REMOVED ||
            event.type === EVENT_TYPES.COMMON_GOVERNANCE_UPDATED) {

            if (!event?.objectId) return;

            const proposals = await genericWhere<Proposal>(ProposalsCollection,
                {
                    state: [PROPOSAL_STATE.VOTING, PROPOSAL_STATE.DISCUSSION],
                    data: { args: { commonId: event.objectId } }
                })

            const commonMembers = await CommonMembersSubcollectionDb.getMany({ commonId: event.objectId }, false);

            if (!commonMembers?.length) return;

            await Promise.all(proposals.map(async proposal => {
                const newTotal = await calculateTotalMembersWithVotingRights(proposal, proposal.data.args.commonId, commonMembers)
                return await db.runTransaction(async transaction => {
                    await proposalsDb.transactional.update(transaction, proposal.id, { votes: { totalMembersWithVotingRight: newTotal } })
                })
            }))
        }
    });
