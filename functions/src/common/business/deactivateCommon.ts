import { IUpdatableCommon } from '../../shared/interfaces/IUpdatableCommon';
import { commonDb } from '../database';
import { UnauthorizedError } from '../../util/errors';
import { createEvent } from '../../util/db/eventDbService';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { hasPermission } from '../../users/business';

/**
 * Deactivating the common with active = false
 * @param commonId - the common id
 * @param userId - the current user
 * @return updatedCommon - the common doc after the update
 */

//curl -H 'authorization: {"uid":"DsFp7lzLWqcsoygIWnZs"}' http://localhost:5003/common-dev-dea4e/us-central1/commons/deactivate -d 'commonId=2bxGi5yAUJeQG4Aqivii'

export const deactivateCommon = async (commonId: string, userId: string): Promise<IUpdatableCommon> => {

  if ( ! await hasPermission(userId, commonId) ) {
    throw new UnauthorizedError();
  }

  let updatedCommon = await commonDb.update(
    {
      id: commonId,
      active: false
    } as IUpdatableCommon
  );

  await createEvent({
    userId,
    objectId: commonId,
    type: EVENT_TYPES.COMMON_DEACTIVATED
  });

  return updatedCommon;
};
