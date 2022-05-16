import { Common } from '../../shared/interfaces/commons/Common';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../util/db/eventDbService';
import { CommonError } from '../../util/errors';
import { CommonMembersSubcollection } from '../db/commonMembers';
import { commonsDb } from '../db';


export const removeCommonMember = async (common: Common, userId: string): Promise<void> => {
  const commonMember = await CommonMembersSubcollection(common.id).doc(userId).get()

  if (!commonMember.exists) {
    throw new CommonError('Cant remove a user that is not a member in common',
      {
        common,
        userId,
      })
  }

  logger.info(
    'Removing common member',
    {
      common,
      member: userId,
    }
  );

  await commonMember.ref.delete()

  const memberCount = common.memberCount > 1 ? common.memberCount - 1 : 0

  await commonsDb.update({ memberCount }, common.id)

  await createEvent({
    userId: userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_MEMBER_REMOVED,
  });
};
