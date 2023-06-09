import { Common } from '../../shared/interfaces';
import { createEvent } from '../../util';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';
import { commonsDb } from '../db/common';
import { isCommonMember } from './isCommonMember';
import { EVENT_TYPES } from '../../shared/enums';


export const removeCommonMember = async (common: Common, userId: string): Promise<void> => {
  await isCommonMember(common.id, userId, true)

  logger.info(
    'Removing common member',
    {
      common,
      member: userId,
    }
  );

  await CommonMembersSubcollectionDb.delete({ userId, commonId: common.id })

  const memberCount = common.memberCount > 1 ? common.memberCount - 1 : 0

  await commonsDb.update({ memberCount }, common.id)

  await createEvent({
    userId: userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_MEMBER_REMOVED,
  });
};
