import { Common } from "../../shared/interfaces";
import { CommonError, DbOperationType, createEvent } from "../../util";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { commonsDb } from "../db/common";
import { EVENT_TYPES } from "../../shared/enums";
import { db } from "../../settings";

export const removeCommonMember = async (
  common: Common,
  userId: string
): Promise<void> => {
  await db.runTransaction(async (transaction) => {
    const dbConfig = {
      transaction,
      type: DbOperationType.Transaction,
    } as const;
    const member = await CommonMembersSubcollectionDb.get(
      {
        commonId: common.id,
        userId,
      },
      false,
      dbConfig
    );

    if (!member) {
      throw new CommonError(
        `User (${userId}) is not part of common (${common})`
      );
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
  });
};
