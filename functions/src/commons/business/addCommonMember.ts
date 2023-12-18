import { EVENT_TYPES } from "../../shared/enums";
import { Common, Governance } from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import {
  AlreadyExistsError,
  CommonError,
  DbOperationConfig,
  DbOperationType,
  createEvent,
} from "../../util";
import { isCommonMember } from "./";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { generateCirclesDataForCommonMember } from "./generateCirclesDataForCommonMember";
import { getHierarchicalCommonMembership } from "../../util/getHierarchicalCommonMembership";

export const addCommonMember = async (
  common: Common,
  governance: Governance,
  userId: string,
  circleIds: string[],
  rulesAccepted: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  if (await isCommonMember(common.id, userId, false, dbConfig))
    throw new AlreadyExistsError("CommonMember");

  if (circleIds.length < 1)
    throw new CommonError("cant add member without circle", {
      common,
      userId,
      circleIds,
    });

  const { circles } = generateCirclesDataForCommonMember(
    governance.circles,
    circleIds
  );

  let isFollowing = false;
  if (common.directParent) {
    for await (const membership of getHierarchicalCommonMembership(
      userId,
      common.directParent.commonId,
      dbConfig
    )) {
      isFollowing = membership.member.isFollowing;
      break;
    }
  }

  await CommonMembersSubcollectionDb.add(
    {
      commonId: common.id,
      commonMember: {
        circleIds: Object.values(circles.map),
        userId,
        rulesAccepted,
        isFollowing,
        followMethod: "hierarchy",
        streamsUnreadCount: 0,
        allStreamsUnreadCount: 0,
        streamsUnseenCount: 0,
        unreadCountByStream: {},
        streamsUnreadCountByProjectStream: {},
        unreadCountByProjectStream: {},
      },
    },
    dbConfig
  );

  if (isFollowing) {
    await createEvent(
      {
        userId,
        objectId: common.id,
        type: EVENT_TYPES.USER_FOLLOWED_COMMON,
      },
      dbConfig
    );
  }

  await commonsDb.update(
    { memberCount: common.memberCount + 1 },
    common.id,
    true,
    dbConfig
  );

  await createEvent(
    {
      userId,
      objectId: common.id,
      type: EVENT_TYPES.COMMON_MEMBER_ADDED,
    },
    dbConfig
  );
};
