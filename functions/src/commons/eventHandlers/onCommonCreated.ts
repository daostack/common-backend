import { isNil } from "lodash";
import { DISCUSSION_PREDEFINED_TYPES, EVENT_TYPES } from "../../shared/enums";
import {
  Common,
  CreateDiscussionPayload,
  IEvent,
} from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { createSystemMessagesOnCommonCreated } from "../business/createSystemMessagesOnCommonCreated";
import { DocumentData, Timestamp } from "firebase-admin/firestore";
import { createDiscussionService } from "../../discussion/services";
import { commonFeedDb } from "../db/commonFeed";
import { follow } from "../services/follow";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../util";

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
    setFollowForFounder: true,
  };
  const results = await Promise.allSettled([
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
    setFollowForFounder(common).catch((err) => {
      logger.error("error in setFollowForFounder", err);
      actionsProccessed.setFollowForFounder = false;
    }),
  ]);

  for (const result of results) {
    if (result.status === "rejected") {
      throw result.reason;
    }
  }
};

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

  const discussion = await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };
    const discussion = await createDiscussionService(
      discussionPayload,
      dbConfig
    );

    const commonFeedObject = await commonFeedDb.get(
      {
        id: discussion.id,
        commonId: common.id,
      },
      true,
      dbConfig
    );

    const pinnedFeedItems = [
      { pinnedAt: Timestamp.now(), feedObjectId: commonFeedObject.id },
      ...(common?.pinnedFeedItems || []),
    ];
    await commonsDb.update({ pinnedFeedItems }, common.id, true, dbConfig);

    return discussion;
  });

  return discussion;
}

async function setFollowForFounder(common: Common) {
  const commonMember = await CommonMembersSubcollectionDb.get(
    {
      commonId: common.id,
      userId: common.founderId,
    },
    true
  );
  return follow({
    commonId: common.id,
    commonMember,
    followMethod: "governance",
  });
}
