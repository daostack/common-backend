import { EVENT_TYPES } from "../../shared/enums";
import { Common } from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import { ArgumentError, CommonError, createEvent } from "../../util";
import { isCommonMember } from "./";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const addCommonMember = async (
  common: Common,
  userId: string,
  circleIds: string[],
  rulesAccepted: boolean
) => {
  if (await isCommonMember(common.id, userId, false))
    throw new ArgumentError("Already a common member", userId);

  if (circleIds.length < 1)
    throw new CommonError("cant add member without circle", {
      common,
      userId,
      circleIds,
    });

  await CommonMembersSubcollectionDb.add({
    commonId: common.id,
    commonMember: {
      circleIds,
      userId,
      rulesAccepted,
      isFollowing: false,
      streamsUnreadCount: 0,
      allStreamsUnreadCount: 0,
      streamsUnseenCount: 0,
      unreadCountByStream: {},
      streamsUnreadCountByProjectStream: {},
      unreadCountByProjectStream: {},
    },
  });

  await commonsDb.update({ memberCount: common.memberCount + 1 }, common.id);

  await createEvent({
    userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_MEMBER_ADDED,
  });
};
