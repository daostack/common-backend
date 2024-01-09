import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { ACTIONS } from "../../../shared/enums";
import { DeleteCommonActionArgs } from "../../../shared/schemas";
import { hasPermission } from "../../../users/business";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../../util";
import { deleteCommon } from "./deleteCommon";

export const deleteCommonAction = async (args: DeleteCommonActionArgs) => {
  const { commonId, userId } = args;
  return runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };
    const [governance, commonMember] = await Promise.all([
      governanceDb.get({ commonId }, true, dbConfig),
      CommonMembersSubcollectionDb.get({ userId, commonId }, true, dbConfig),
    ]);

    hasPermission(
      {
        commonMember,
        circles: governance.circles,
        action: ACTIONS.DELETE_COMMON,
      },
      true
    );

    return deleteCommon(args, dbConfig);
  });
};
