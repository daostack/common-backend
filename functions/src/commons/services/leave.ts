import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { LeaveCommonPayload } from '../../shared/types/LeaveCommonPayload';
import { commonsDb } from '../db';
import { SubscriptionsCollection } from '../../subscriptions/db';
import { removeCommonMember } from '../business/removeCommonMember'
import { cancelSubscription } from '../../subscriptions/business';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { genericWhere } from '../../util/db/genericWhere';
import { SUBSCRIPTION_STATUS } from '../../shared/enums/SUBSCRIPTION_STATUS';



/**
 * Leave the common
 * @param payload.commonId - the common id
 * @param payload.userId - the current user
 * @return true if success, error if error
 */

export const leave = async (payload: LeaveCommonPayload): Promise<boolean> => {
    const { userId, commonId } = payload;

    const userSubs = await genericWhere<Subscription>(SubscriptionsCollection, { userId, commonId })

    for await (const sub of userSubs) {
        await cancelSubscription(sub, SUBSCRIPTION_STATUS.CanceledByUser)
    }

    // remove member from common
    const common = await commonsDb.get(commonId, true)
    await removeCommonMember(common, userId)

    // fire the event
    await createEvent({
        userId,
        objectId: commonId,
        type: EVENT_TYPES.USER_LEFT_COMMON,
    });

    return true

};
