import { commonsDb } from '../db/common';
import { createEvent } from '../../util/dbutils/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { CommonUpdatePayload } from '../../shared/types/CommonUpdatePayload';
import { CommonUpdate } from '../../shared/interfaces/commons/Common';

/**
 * Updating the common with the new data
 * @param payload - contains data of user and common updates
 * @return updatedCommon - the common doc after the update
 */
export const update = async (payload: CommonUpdatePayload): Promise<CommonUpdate> => {

    const updatedCommon = await commonsDb.update(payload.changes, payload.commonId);

    await createEvent({
        userId: payload.userId,
        objectId: payload.commonId,
        type: EVENT_TYPES.COMMON_UPDATED,
    });

    return updatedCommon;
};
