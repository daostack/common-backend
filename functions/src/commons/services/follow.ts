import { createEvent } from "../../util";
import { EVENT_TYPES } from "../../shared/enums";
import { FollowPayload } from "../../shared/types";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const follow = async (payload: FollowPayload) => {
  const { userId, commonId } = payload;

  await CommonMembersSubcollectionDb.update({
    userId,
    commonId,
    update: {
      isFollowing: true,
    },
  });

  await createEvent({
    userId,
    objectId: commonId,
    type: EVENT_TYPES.USER_FOLLOWED_COMMON,
  });
};
