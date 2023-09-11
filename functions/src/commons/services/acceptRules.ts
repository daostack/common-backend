import { DbOperationConfig, DbOperationType } from "../../util";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const acceptRules = async (
  commonMemberId: string,
  commonId: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  await CommonMembersSubcollectionDb.update(
    {
      commonMemberId,
      commonId,
      update: { rulesAccepted: true },
    },
    dbConfig
  );
};
