import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../../shared/configs/RUNTIME_OPTIONS';
import { CommonMembersSubcollectionDb } from '../../commons/db/commonMembers';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { genericWhere } from '../../util/dbutils/genericWhere';
import { calculateTotalMembersWithVotingRights } from '../business/proposals/calculateTotalMembersWithVotingRights';
import { proposalsDb } from '../db/proposals';
import { ProposalsCollection } from '../db/proposals/ProposalsCollection';
import { runWithTransactionManager } from '../../util/dbutils/TransactionManager';

export const onRecalculateTotalVotingPower = functions.runWith({ ...RUNTIME_OPTIONS }).firestore
    .document(`/${COLLECTIONS.Events}/{id}`)
    .onCreate(async (eventSnap, _context) => {
        const event = eventSnap.data() as IEvent;

        await runWithTransactionManager(async (event, manager) => {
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
                    },
                    {
                        transaction: manager.transaction
                    })

                const commonMembers = await CommonMembersSubcollectionDb.getMany({ commonId: event.objectId }, false, manager);

                if (!commonMembers?.length) return;
            
                await Promise.all(proposals.map(async proposal => {
                    const newTotal = await calculateTotalMembersWithVotingRights(proposal, proposal.data.args.commonId, commonMembers, manager)
                    await proposalsDb.update(proposal.id, { votes: { totalMembersWithVotingRight: newTotal } }, manager)
                }))
            }
        }, event);
    });
