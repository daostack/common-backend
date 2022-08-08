import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { LeaveCommonPayload } from '../../shared/types/LeaveCommonPayload';
import { commonsDb } from '../db';
import { ProposalsCollection } from '../../proposals/db';
import { SubscriptionsCollection } from '../../subscriptions/db';
import { removeCommonMember } from '../business/removeCommonMember'
import { cancelSubscription } from '../../subscriptions/business';
import { CANCELLATION_REASON } from '../../shared/enums/CANCELLATION_REASON';
import { ISubscription } from '../../shared/interfaces/subscriptions/ISubscription';
import { Common } from '../../shared/interfaces/commons/Common';
import { Proposal } from '../../shared/interfaces/proposals/Proposal';
import { genericWhere } from '../../util/db/genericWhere';



/**
 * Leave the common
 * @param payload.commonId - the common id
 * @param payload.userId - the current user
 * @return true if success, error if error
 */

export const leave = async (payload: LeaveCommonPayload): Promise<boolean> => {
    const { userId, commonId } = payload;

    // cancel all my subscriptions for this common's proposals

    const proposals = await genericWhere<Proposal>(ProposalsCollection, { data: { args: { commonId } } })
    const commonProposalIds: string[] = proposals.map(e => e.id)
    const userSubs = await genericWhere<ISubscription>(SubscriptionsCollection, { userId })
    const userCommonSubs = userSubs.filter(e => commonProposalIds.includes(e.proposalId))
    for (const sub of userCommonSubs) {
        await cancelSubscription(sub, CANCELLATION_REASON.CanceledByUser)
    }

    // remove member from common
    const common: Common = await commonsDb.get(commonId)
    await removeCommonMember(common, userId)

    // fire the event
    await createEvent({
        userId,
        objectId: commonId,
        type: EVENT_TYPES.USER_LEFT_COMMON,
    });

    return true

};
