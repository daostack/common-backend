import { ICommonUpdate } from '../../shared/interfaces/ICommonUpdate';
import { IUpdatableCommon } from '../../shared/interfaces/IUpdatableCommon';
import { commonsDb } from '../db';
import { createCommonHistory } from '../../commonEditHistory/business';
import { UnauthorizedError } from '../../util/errors';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { hasPermission } from '../../users/business';
import { UpdateCommonPayload } from '../../shared/types/UpdateCommonPayload';

/**
 * Updating the common with the new data
 * @param payload - contains data of user and common updates
 * @return updatedCommon - the common doc after the update
 */
export const update = async (payload: UpdateCommonPayload): Promise<IUpdatableCommon> => {
    const existedCommon = await commonsDb.get(payload.commonId);

    const isHasPermission = await hasPermission(payload.userId, payload.commonId);

    if (!isHasPermission) throw new UnauthorizedError();

    // the doc that was saved in the commonEditHistory collection
    const commonHistoryRecord = await createCommonHistory(
                                    payload as ICommonUpdate,
                                    existedCommon
    );

    const updatedCommon = await commonsDb.update(
        {
            id: payload.commonId,
            ...payload.changes
        } as IUpdatableCommon
    );

    await createEvent({
        userId: commonHistoryRecord.changedBy,
        objectId: commonHistoryRecord.commonId,
        type: EVENT_TYPES.COMMON_UPDATED,
    });

    return updatedCommon;
};
