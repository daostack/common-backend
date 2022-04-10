

import { commonsDb } from '../db';
import { UnauthorizedError } from '../../util/errors';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { hasPermission } from '../../users/business';
import { DeactivateCommonPayload } from '../../shared/types/DeactivateCommonPayload';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';
import { CommonUpdate } from '../../shared/interfaces/commons/Common';

/**
 * Deactivating the common with active = false
 * @param commonId - the common id
 * @param userId - the current user
 * @return updatedCommon - the common doc after the update
 */
export const deactivate = async (payload: DeactivateCommonPayload): Promise<CommonUpdate> => {
    const {
        userId,
        commonId,
    } = payload;

    if (
        !(await hasPermission())
    ) throw new UnauthorizedError();

    const updatedCommon = await commonsDb.update({ state: COMMON_STATE.INACTIVE }, commonId);

    await createEvent({
        userId,
        objectId: commonId,
        type: EVENT_TYPES.COMMON_DEACTIVATED,
    });

    return updatedCommon;
};
