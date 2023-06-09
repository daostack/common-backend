import { commonsDb } from '../db/common';
import { CommonError } from '../../util/errors';
import { createEvent } from '../../util';
import { EVENT_TYPES , COMMON_STATE } from '../../shared/enums';
import { DeactivateCommonPayload } from '../../shared/types';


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
