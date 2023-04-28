import { DbOperationConfig } from 'src/util/db/operations';
import { CommonError } from '../../util/errors';
import { commonsDb } from '../db/common';
import { CommonMembersSubcollectionDb } from '../db/commonMembers';


export const isCommonMember = async (commonId: string, userId: string, throws = false, config?: DbOperationConfig) => {
  const common = await commonsDb.get(commonId, true, config);

  const member = await CommonMembersSubcollectionDb.get({ userId, commonId }, false, config)

  if (!member) {
    if (throws) {
      throw new CommonError(`User (${userId}) is not part of common (${common})`);
    } else {
      return false;
    }
  }

  return true;
};
