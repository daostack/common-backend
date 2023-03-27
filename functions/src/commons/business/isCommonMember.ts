import { TransactionManager } from '../../util/dbutils/TransactionManager';
import { CommonError } from '../../util/errors';
import { commonsDb } from '../db/common';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';


export const isCommonMember = async (commonId: string, userId: string, throws = false, manager?: TransactionManager) => {
  const common = await commonsDb.get(commonId, true, manager);

  const member = await CommonMembersSubcollectionDb.get({ userId, commonId }, false, manager)

  if (!member) {
    if (throws) {
      throw new CommonError(`User (${userId}) is not part of common (${common})`);
    } else {
      return false;
    }
  }

  return true;
};
