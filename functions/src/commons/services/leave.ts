import { createEvent } from '../../util';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { LeaveCommonPayload } from '../../shared/types/LeaveCommonPayload';
import { commonsDb } from '../db/common';
import { SubscriptionsCollection } from '../../subscriptions/db/SubscriptionsCollection';
import { removeCommonMember } from '../business/removeCommonMember'
import { cancelSubscription } from '../../subscriptions/business';
import { genericWhere } from '../../util';
import { SUBSCRIPTION_STATUS } from '../../shared/enums/SUBSCRIPTION_STATUS';
import { PROPOSALS, PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { proposalsDb } from '../../proposals/db/proposals';
import { ProposalsCollection } from '../../proposals/db/proposals/ProposalsCollection';
import { CommonError } from '../../util/errors';
import { removeCircleFromMemberAction } from '../../proposals/business';

import { checkLeaveCommonErrors, LEAVE_COMMON_ERRORS } from '../business/checkLeaveCommonErrors';
import { HandleWithTransactionManager, TransactionManager } from '../../util/dbutils/TransactionManager';

/**
 * Leave the common
 * @param payload.commonId - the common id
 * @param payload.userId - the current user
 * @return true if success, error if error
 */


/** Leaving a common implies that:
 * - The user is no longer a member of the parent common circle (but remains as member of the parent common).
 * - The user is no longer a member of the common.
 * - The user is no longer a member of all the children commons.
 */
export const leave: HandleWithTransactionManager<LeaveCommonPayload, boolean> = async (payload: LeaveCommonPayload, manager: TransactionManager, authUserId?: string) => {

    if (!authUserId) { 
        throw new Error('User must be authenticated')
    }
    
    const { commonId } = payload;
    const common = await commonsDb.get(commonId, true, manager)

    /** If the common has a directParent, then the remove the user from that parent project circle,
     * explicitely do not recurse to leave that circle subcommon in this case.
     */
    if (common?.directParent && common?.directParent.circleId) {
        const parentCommonId = common.directParent.commonId
        const circleId = common.directParent.circleId
        
        await removeCircleFromMemberAction({
            circleId,
            commonId: parentCommonId,
            userId: authUserId
        }, manager, false)
    }

    /** 
     * After leaving the parent common circle, leave the children of this commonn first 
     * Warning recursive call to this function.
    */
    const subcommons = await commonsDb.getSubcommons(commonId, manager);
    await Promise.all(subcommons.map(subcommon => {
        return leave({commonId: subcommon.id, userId: authUserId}, manager, authUserId);
    }))

    /** 
     * Then, after the user left all the subcommons recursively (or there are no subcommons).
     * leave this common
     */

    const leaveCommonErrors = new Set(await checkLeaveCommonErrors(commonId, authUserId, manager));

    if (leaveCommonErrors.has(LEAVE_COMMON_ERRORS.LAST_IN_CRITICAL_CIRCLE)) {
        throw new CommonError(LEAVE_COMMON_ERRORS.LAST_IN_CRITICAL_CIRCLE)
    }

    if (leaveCommonErrors.has(LEAVE_COMMON_ERRORS.LAST_MEMBER)) {
        throw new CommonError(LEAVE_COMMON_ERRORS.LAST_MEMBER)
    }

    const userSubs = await genericWhere(SubscriptionsCollection,
        {
            userId: authUserId,
            commonId,
            status: [SUBSCRIPTION_STATUS.Active, SUBSCRIPTION_STATUS.PaymentFailed],
        },
        {
            transaction: manager.transaction
        }
    )

    const activeProposals = [
        ...await genericWhere(ProposalsCollection,
            {
                data: { args: { proposerId: authUserId, commonId } },
                state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
            },
            {
                transaction: manager.transaction
            }),
        ...await genericWhere(ProposalsCollection,
            {
                type: PROPOSALS.ASSIGN_CIRCLE,
                data: { args: { userId: authUserId, commonId } },
                state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
            },
            {
                transaction: manager.transaction
            }),
        ...await genericWhere(ProposalsCollection,
            {
                type: PROPOSALS.REMOVE_CIRCLE,
                data: { args: { userId: authUserId, commonId } },
                state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
            },
            {
                transaction: manager.transaction
            }),
        ...await genericWhere(ProposalsCollection,
            {
                type: PROPOSALS.FUNDS_ALLOCATION,
                data: { args: { otherMemberId: authUserId, commonId } },
                state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
            },
            {
                transaction: manager.transaction
            }),
    ]

    await Promise.all(activeProposals.map(async proposal => {
        await proposalsDb.update(proposal.id, { state: PROPOSAL_STATE.RETRACTED }, manager)
    }))

    for await (const sub of userSubs) {
        await cancelSubscription(sub, SUBSCRIPTION_STATUS.CanceledByUser, manager)
    }

    // remove member from common
    await removeCommonMember(common, authUserId, manager)
    
    // fire the event
    await createEvent({
        userId: authUserId,
        objectId: commonId,
        type: EVENT_TYPES.USER_LEFT_COMMON,
    }, manager);
    
    return true
};
