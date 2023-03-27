import { Common, EVENT_TYPES } from '../../shared';
import { createEvent } from '../../util';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';
import { commonsDb } from '../db/common';
import { isCommonMember } from './isCommonMember';
import { TransactionManager } from '../../util/dbutils/TransactionManager';


export const removeCommonMember = async (common: Common, userId: string, manager?: TransactionManager): Promise<void> => {
  await isCommonMember(common.id, userId, true, manager)

  logger.info(
    'Removing common member',
    {
      common,
      member: userId,
    }
  );

  await CommonMembersSubcollectionDb.delete({ userId, commonId: common.id }, manager)

  const memberCount = common.memberCount > 1 ? common.memberCount - 1 : 0

  await commonsDb.update({ memberCount }, common.id, true, manager)

  await createEvent({
    userId: userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_MEMBER_REMOVED,
  }, manager);
};
