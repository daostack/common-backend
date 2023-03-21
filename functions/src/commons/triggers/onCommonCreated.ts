import { DocumentData, Timestamp } from "firebase-admin/firestore";
import * as functions from "firebase-functions";
import { createDiscussionService } from "../../discussion/services";
import {
  RUNTIME_OPTIONS,
  VPC_CONNECTOR,
  regions
} from "../../shared/configs/RUNTIME_OPTIONS";
import { COLLECTIONS } from "../../shared/enums/COLLECTIONS";
import { DISCUSSION_PREDEFINED_TYPES } from "../../shared/enums/DISCUSSION";
import { CreateDiscussionPayload } from "../../shared/interfaces/CreateDiscussionPayload";
import { commonsDb } from "../db/common";
import { commonFeedDb } from "../db/commonFeed";

export const onCommonCreated = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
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
