import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { LeaveCommonPayload } from '../../shared/types/LeaveCommonPayload';

/**
 * Leave the common
 * @param commonId - the common id
 * @param userId - the current user
 * @return boolean true if success
 */

export const leave = async (payload: LeaveCommonPayload): Promise<boolean> => {

    await createEvent({
        userId: payload.userId,
        objectId: payload.commonId,
        type: EVENT_TYPES.USER_LEFT_COMMON,
    });

    return true

};
