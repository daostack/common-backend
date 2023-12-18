import { DbOperationConfig, DbOperationType } from "../../util";
import { CommonError } from "../../util/errors";
import { commonsDb } from "../db/common";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const isCommonMember = async (
  commonId: string,
  userId: string,
  throws = false,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const member = await CommonMembersSubcollectionDb.get(
    { userId, commonId },
    false,
    dbConfig
  );

  if (!member) {
    if (throws) {
      const common = await commonsDb.get(commonId, true, dbConfig);
      throw new CommonError(
        `User (${userId}) is not part of common (${common})`
      );
    } else {
      return false;
    }
  }

  return true;
};
