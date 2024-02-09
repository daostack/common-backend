import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { ACTIONS } from "../../../shared/enums";
import { DeleteCommonActionArgs } from "../../../shared/schemas";
import { hasPermission } from "../../../users/business";
import { deleteCommon } from "./deleteCommon";

export const deleteCommonAction = async (args: DeleteCommonActionArgs) => {
  const { commonId, userId } = args;
  const [governance, commonMember] = await Promise.all([
    governanceDb.get({ commonId }, true),
    CommonMembersSubcollectionDb.get({ userId, commonId }, true),
  ]);

  hasPermission(
    {
      commonMember,
      circles: governance.circles,
      action: ACTIONS.DELETE_COMMON,
    },
    true
  );

  return deleteCommon(args);
};
