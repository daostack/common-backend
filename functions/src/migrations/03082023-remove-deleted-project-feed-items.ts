// import { Timestamp } from "firebase-admin/firestore";
import { Timestamp } from "firebase-admin/firestore";
import { db } from "../settings";
import { COLLECTIONS, COMMON_STATE, SUBCOLLECTIONS } from "../shared/enums";
import { Common, CommonFeedObject, FeedObjectTypes } from "../shared/interfaces";

const migration = async () => {
  const feedItems = (await db.collectionGroup(SUBCOLLECTIONS.CommonFeed).get())
    .docs;

  await Promise.all(
    feedItems.map(async (feedItemDoc) => {
      const feedItem = feedItemDoc.data() as CommonFeedObject;
      if (feedItem.data.type !== FeedObjectTypes.Project) return;
      const commonDoc = await db
        .collection(COLLECTIONS.Commons)
        .doc(feedItem.data.id)
        .get();
      const common = commonDoc.data() as Common;
      if (common.state !== COMMON_STATE.INACTIVE) return;
      await feedItemDoc.ref.update({
        isDeleted: true,
        deletedAt: Timestamp.now(),
      });
    })
  );
};

(async () => await migration())();
