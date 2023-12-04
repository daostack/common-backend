import { DbOperationConfig, DbOperationType, createEvent } from "../../util";
import { EVENT_TYPES } from "../../shared/enums";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { CommonMember } from "../../shared/interfaces";

export const unfollow = async (
  payload: {
    commonId: string;
    commonMember: CommonMember;
    followMethod: CommonMember["followMethod"];
  },
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const { commonMember, commonId } = payload;

  await CommonMembersSubcollectionDb.update(
    {
      commonMemberId: commonMember.id,
      commonId,
      update: {
        isFollowing: false,
        followMethod: payload.followMethod,
      },
    },
    dbConfig
  );

  await createEvent({
    userId: commonMember.userId,
    objectId: commonId,
    type: EVENT_TYPES.USER_UNFOLLOWED_COMMON,
  });
};
