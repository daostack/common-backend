import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { LeaveCommonPayload } from '../../shared/types/LeaveCommonPayload';
import { commonsDb } from '../db';
import { proposalsDb } from '../../proposals/db';
import { subscriptionDb } from '../../subscriptions/database';
import { removeCommonMember } from '../business/removeCommonMember'
/**
 * Leave the common
 * @param commonId - the common id
 * @param userId - the current user
 * @return true if success, error if error
 */

export const leave = async (payload: LeaveCommonPayload): Promise<boolean> => {

    const { userId, commonId } = payload;
    
    // cancel all my subscriptions for this common's proposals
    // ..this would have been so much easier if we had subscription.commonId
    const commonProposals = await proposalsDb.getMany({commonId})
    const commonProposalIds = commonProposals.map( e => e.id )
    let mySubs = await subscriptionDb.getMany({userId})
    mySubs = mySubs.filter( e => commonProposalIds.includes( e.proposalId ))
    for ( let sub of mySubs ) {
       sub.status = 'CanceledByUser'
       await subscriptionDb.update(sub)
    }

    // remove member from common
    const common = await commonsDb.get(commonId);
    await removeCommonMember(common, userId)

    // fire the event
    await createEvent({
        userId,
        objectId: commonId,
        type: EVENT_TYPES.USER_LEFT_COMMON,
    });

    return true

};
