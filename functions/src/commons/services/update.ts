import { commonsDb } from '../db';
import { UnauthorizedError } from '../../util/errors';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { hasPermission } from '../../users/business';
import { CommonUpdatePayload } from '../../shared/types/CommonUpdatePayload';
import { CommonUpdate } from '../../shared/interfaces/commons/Common';

/**
 * Updating the common with the new data
 * @param payload - contains data of user and common updates
 * @return updatedCommon - the common doc after the update
 */
export const update = async (payload: CommonUpdatePayload): Promise<CommonUpdate> => {

    if (!await hasPermission()) throw new UnauthorizedError();

    const updatedCommon = await commonsDb.update(payload.changes, payload.commonId);

    await createEvent({
        userId: payload.userId,
        objectId: payload.commonId,
        type: EVENT_TYPES.COMMON_UPDATED,
    });

    return updatedCommon;
};
