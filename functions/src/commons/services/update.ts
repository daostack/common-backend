import { commonsDb } from '../db';
import { CommonError } from '../../util/errors';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { CommonUpdatePayload } from '../../shared/types/CommonUpdatePayload';
import { CommonUpdate } from '../../shared/interfaces/commons/Common';

/**
 * Updating the common with the new data
 * @param payload - contains data of user and common updates
 * @return updatedCommon - the common doc after the update
 */
export const update = async (payload: CommonUpdatePayload): Promise<CommonUpdate> => {

    const { founderId } = await commonsDb.get(payload.commonId, true)

    if (payload.userId !== founderId) throw new CommonError('User not permitted', payload);

    const updatedCommon = await commonsDb.update(payload.changes, payload.commonId);

    await createEvent({
        userId: payload.userId,
        objectId: payload.commonId,
        type: EVENT_TYPES.COMMON_UPDATED,
    });

    return updatedCommon;
};
