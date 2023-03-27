import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { Common } from '../../shared/interfaces/commons/Common';
import { commonsDb } from '../db/common';
import { ArgumentError, CommonError, createEvent } from '../../util';
import { isCommonMember } from './';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';
import { TransactionManager } from '../../util/dbutils/TransactionManager';

export const addCommonMember = async (
  common: Common,
  userId: string,
  circleIds: string[],
  rulesAccepted: boolean,
  manager?: TransactionManager
) => {
  if (await isCommonMember(common.id, userId, false, manager)) throw new ArgumentError("Already a common member", userId)

  if (circleIds.length < 1) throw new CommonError("cant add member without circle", { common, userId, circleIds })

  await CommonMembersSubcollectionDb.add(
    {
      commonId: common.id,
      commonMember: {
        circleIds,
        userId,
        rulesAccepted
      }
    }, manager)

  await commonsDb.update({ memberCount: common.memberCount + 1 }, common.id, true, manager);

  await createEvent({
    userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_MEMBER_ADDED,
  }, manager);
  
};
