import { commonsDb } from '../db/common';
import { createEvent } from '../../util/dbutils/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { CommonUpdatePayload } from '../../shared/types/CommonUpdatePayload';
import { CommonUpdate } from '../../shared/interfaces/commons/Common';
import { CommonsCollection } from '../db/common/CommonsCollection';
import { CommonError } from '../../util/errors';

/**
 * Updating the common with the new data
 * @param payload - contains data of user and common updates
 * @return updatedCommon - the common doc after the update
 */
export const update = async (payload: CommonUpdatePayload): Promise<CommonUpdate> => {

    const common = await commonsDb.get(payload.commonId, true)

    if (payload.changes?.name && common.directParent?.commonId) {
        const updatedName = payload.changes.name
        const existingCommonWithName = await CommonsCollection
            .orderBy("name")
            .where("directParent.commonId", "==", common.directParent?.commonId)
            .where("name", ">=", updatedName.toUpperCase())
            .where("name", "<=", updatedName.toLowerCase() + "\uf8ff").get()

        if (existingCommonWithName.docs.length) {
            throw new CommonError(`common name ${updatedName} already exists`, { statusCode: 409 })
        }
    }

    const updatedCommon = await commonsDb.update(payload.changes, payload.commonId);

    await createEvent({
        userId: payload.userId,
        objectId: payload.commonId,
        type: EVENT_TYPES.COMMON_UPDATED,
    });

    return updatedCommon;
};
