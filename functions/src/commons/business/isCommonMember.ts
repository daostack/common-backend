import { CommonError } from '../../util/errors';
import { commonsDb } from '../db';


export const isCommonMember = async (commonId: string, userId: string, throws = false) => {
  const common = await commonsDb.get(commonId);

  const member = await common.members.doc(userId).get()

  if (!member) {
    if (throws) {
      throw new CommonError(`User (${userId}) is not part of common (${common})`);
    } else {
      return false;
    }
  }

  return true;
};
