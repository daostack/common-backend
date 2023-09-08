import { createEvent } from "../../util";
import { EVENT_TYPES } from "../../shared/enums";
import { UnfollowPayload } from "../../shared/types";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const unfollow = async (payload: UnfollowPayload) => {
  const { userId, commonId } = payload;

  await CommonMembersSubcollectionDb.update({
    userId,
    commonId,
    update: {
      isFollowing: false,
    },
  });

  await createEvent({
    userId,
    objectId: commonId,
    type: EVENT_TYPES.USER_UNFOLLOWED_COMMON,
  });
};
