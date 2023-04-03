import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums/COLLECTIONS";
import { Timestamp } from "firebase-admin/firestore";
import { v4 } from "uuid";
import { DISCUSSION_PREDEFINED_TYPES } from "../shared/enums/DISCUSSION";
import { Common } from "../shared/interfaces/commons/Common";
import { FeedObjectTypes } from "../shared/interfaces/commons/CommonFeedObject";

/**
 * Adds a nullable vote for members who didn't case a vote to finalized proposals
 */
const migration = async () => {
  const addGeneralDiscussionToCommons = async () => {
    const batches: FirebaseFirestore.WriteBatch[] = [];

    const commons = (await db.collection(COLLECTIONS.Commons).get())
      .docs.map((doc) => doc.data()) as Common[];

    await Promise.all(
      commons.map(async (common) => {
        const batch = db.batch();
        const generalDiscussion = (
          await db
            .collection(COLLECTIONS.Discussion)
            .where("predefinedType", "==", DISCUSSION_PREDEFINED_TYPES.GENERAL)
            .where("commonId", "==", common.id)
            .get()
        )?.docs[0]?.data();
        if (generalDiscussion) return;

        const discussionDoc = {
          id: v4(),
          createdAt: Timestamp.fromDate(new Date()),
          updatedAt: Timestamp.fromDate(new Date()),
          lastMessage: Timestamp.fromDate(new Date()),
          messageCount: 0,
          followers: [],
          ownerId: common.founderId,
          commonId: common.id,
          files: [],
          images: [],
          circleVisibility: [],
          title: "General",
          message: "",
          predefinedType: DISCUSSION_PREDEFINED_TYPES.GENERAL,
        };
        batch.set(
          db.collection(COLLECTIONS.Discussion).doc(discussionDoc.id),
          discussionDoc
        );

        const commonFeedObjectDoc = {
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
          id: v4(),
          userId: common.founderId,
          data: {
            type: FeedObjectTypes.Discussion,
            id: discussionDoc.id,
            discussionId: null,
          },
          circleVisibility: [],
        };
        batch.set(
          db
            .collection(COLLECTIONS.Commons)
            .doc(common.id)
            .collection(SUBCOLLECTIONS.CommonFeed)
            .doc(commonFeedObjectDoc.id),
          commonFeedObjectDoc
        );

        const pinnedFeedItems = [
          { pinnedAt: Timestamp.now(), feedObjectId: commonFeedObjectDoc.id },
          ...(common?.pinnedFeedItems || []),
        ];
        batch.update(
          db.collection(COLLECTIONS.Commons).doc(common.id),
          { pinnedFeedItems }
        );

        batches.push(batch);
      })
    );

    return batches;
  };

  return await Promise.all(
    [...(await addGeneralDiscussionToCommons())].map((batch) => batch.commit())
  );
};

(async () => await migration())();
