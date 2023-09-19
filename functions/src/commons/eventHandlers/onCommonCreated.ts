import { isNil } from "lodash";
import { DISCUSSION_PREDEFINED_TYPES, EVENT_TYPES } from "../../shared/enums";
import {
  Common,
  CreateDiscussionPayload,
  IEvent,
} from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { autoJoinChildrenCircles } from "../business/autoJoinChildrenCircles";
import { createSystemMessagesOnCommonCreated } from "../business/createSystemMessagesOnCommonCreated";
import { DocumentData, Timestamp } from "firebase-admin/firestore";
import { createDiscussionService } from "../../discussion/services";
import { commonFeedDb } from "../db/commonFeed";

export const onCommonCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_CREATED }
) => {
  const { objectId: commonId } = event;

  if (isNil(commonId)) return;

  const common = await commonsDb.get(commonId, false);
  if (!common) return;

  const actionsProccessed = {
    autoJoinMembersToCircles: true,
    createHomeDiscussion: true,
    createSystemMessages: true,
  };
  const results = await Promise.allSettled([
    autoJoinMembersToCircles(common).catch((err) => {
      actionsProccessed.autoJoinMembersToCircles = false;
      logger.error("error in autoJoinMembersToCircles", err);
    }),
    createAndPinDiscussion(common, {
      title: "Home",
      message: "",
      predefinedType: DISCUSSION_PREDEFINED_TYPES.HOME,
    }).catch((err) => {
      actionsProccessed.createHomeDiscussion = false;
      logger.error("error in createHomeDiscussion", err);
    }),
    createSystemMessagesOnCommonCreated(common.id).catch(() => {
      actionsProccessed.createSystemMessages = false;
      logger.error("error in createSystemMessages");
    }),
  ]);

  for (const result of results) {
    if (result.status === "rejected") {
      throw result.reason;
    }
  }
};

async function autoJoinMembersToCircles(common: Common) {
  const parentCommonId = common?.directParent?.commonId;
  if (parentCommonId) {
    const parentCommonMembers = await CommonMembersSubcollectionDb.getMany(
      {
        commonId: parentCommonId,
      },
      false
    );

    for (const member of parentCommonMembers) {
      await autoJoinChildrenCircles(parentCommonId, member.userId);
    }
  }
}

async function createAndPinDiscussion(
  common: DocumentData,
  payload: Pick<CreateDiscussionPayload, "title" | "message" | "predefinedType">
) {
  const discussionPayload = {
    ownerId: common.founderId,
    commonId: common.id,
    files: [],
    images: [],
    circleVisibility: [],
    ...payload,
  };
  const discussion = await createDiscussionService(discussionPayload);
  const commonFeedObject = await commonFeedDb.get(
    {
      id: discussion.id,
      commonId: common.id,
    },
    true
  );

  const pinnedFeedItems = [
    { pinnedAt: Timestamp.now(), feedObjectId: commonFeedObject.id },
    ...(common?.pinnedFeedItems || []),
  ];
  await commonsDb.update({ pinnedFeedItems }, common.id, true);

  return discussion;
}
