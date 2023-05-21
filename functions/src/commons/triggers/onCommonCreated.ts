import { DocumentData, Timestamp } from "firebase-admin/firestore";
import * as functions from "firebase-functions";
import { createDiscussionService } from "../../discussion/services";
import { RUNTIME_OPTIONS } from "../../shared/configs";
import { COLLECTIONS, DISCUSSION_PREDEFINED_TYPES } from "../../shared/enums";
import { CreateDiscussionPayload } from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import { commonFeedDb } from "../db/commonFeed";

export const onCommonCreated = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.Commons}/{id}`)
  .onCreate(async (snap, _context) => {
    const common = snap.data();
    await createAndPinDiscussion(common, {
      title: "General",
      message: "",
      predefinedType: DISCUSSION_PREDEFINED_TYPES.GENERAL,
    });
  });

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
    discussion.id,
    common.id,
    true
  );

  const pinnedFeedItems = [
    { pinnedAt: Timestamp.now(), feedObjectId: commonFeedObject.id },
    ...(common?.pinnedFeedItems || []),
  ];
  await commonsDb.update({ pinnedFeedItems }, common.id, true);
}
