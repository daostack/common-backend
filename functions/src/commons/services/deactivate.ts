import { commonsDb } from '../db/common';
import { CommonError } from '../../util/errors';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { DeactivateCommonPayload } from '../../shared/types/DeactivateCommonPayload';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';


export const deactivate = async (payload: DeactivateCommonPayload) => {
    const { userId, commonId } = payload;

    const { founderId } = await commonsDb.get(commonId, true)

    if (userId !== founderId) throw new CommonError('User not permitted', payload);

    const updatedCommon = await commonsDb.update({ state: COMMON_STATE.INACTIVE }, commonId);

    await createEvent({
        userId,
        objectId: commonId,
        type: EVENT_TYPES.COMMON_DEACTIVATED,
    });

    return updatedCommon;
};
