import { DocumentData, Timestamp } from "firebase-admin/firestore";
import * as functions from "firebase-functions";
import { createDiscussionService } from "../../discussion/services";
import { RUNTIME_OPTIONS, env } from "../../shared/configs";
import { COLLECTIONS, DISCUSSION_PREDEFINED_TYPES } from "../../shared/enums";
import { Common, CreateDiscussionPayload } from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import { commonFeedDb } from "../db/commonFeed";
import { createSystemMessagesOnCommonCreated } from "../business/createSystemMessagesOnCommonCreated";
import { runTriggerMiddlewares } from "../../util";

export const onCommonCreated = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.Commons}/{id}`)
  .onCreate((snap) =>
    runTriggerMiddlewares(async () => {
      const common = snap.data() as Common;
      await createAndPinDiscussion(common, {
        title: "General",
        message: "",
        predefinedType: DISCUSSION_PREDEFINED_TYPES.GENERAL,
      });

      await createSystemMessagesOnCommonCreated(common.id);
    })
  );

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
