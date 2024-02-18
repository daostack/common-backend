import { Common } from "../../shared/interfaces";
import { AnyTransactionOperationConfig, createEvent } from "../../util";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { commonsDb } from "../db/common";
import { EVENT_TYPES } from "../../shared/enums";

export const removeCommonMember = async (
  common: Common,
  userId: string,
  dbConfig: AnyTransactionOperationConfig
): Promise<void> => {
  const member = await CommonMembersSubcollectionDb.get(
    {
      commonId: common.id,
      userId,
    },
    false,
    dbConfig
  );

  if (!member) {
    return;
  }

  await CommonMembersSubcollectionDb.delete(
    {
      memberId: member.id,
      commonId: common.id,
    },
    dbConfig
  );

  const memberCount = common.memberCount > 1 ? common.memberCount - 1 : 0;

  await commonsDb.update({ memberCount }, common.id, true, dbConfig);

  await createEvent(
    {
      userId: userId,
      objectId: common.id,
      type: EVENT_TYPES.COMMON_MEMBER_REMOVED,
    },
    dbConfig
  );
};
