import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import {
  Common,
  CommonFeedObject,
  DiscussionMessageOwnerType,
} from "../shared/interfaces";

const migration = async () => {
  const batches: FirebaseFirestore.WriteBatch[] = [];

  const commons = (await db.collection(COLLECTIONS.Commons).get()).docs.map(
    (doc) => doc.data() as Common
  );

  await Promise.all(
    commons.map(async (common) => {
      const batch = db.batch();
      const feedItems = (
        await db
          .collection(COLLECTIONS.Commons)
          .doc(common.id)
          .collection(SUBCOLLECTIONS.CommonFeed)
          .get()
      ).docs.map((doc) => doc.data() as CommonFeedObject);
      await Promise.all(
        feedItems.map(async (feedItem) => {
          if (feedItem.data.lastMessage?.userName === "System") {
            batch.update(
              db
                .collection(COLLECTIONS.Commons)
                .doc(common.id)
                .collection(SUBCOLLECTIONS.CommonFeed)
                .doc(feedItem.id),
              {
                "data.lastMessage.ownerType": DiscussionMessageOwnerType.System,
              }
            );
          } else if (feedItem.data.lastMessage) {
            batch.update(
              db
                .collection(COLLECTIONS.Commons)
                .doc(common.id)
                .collection(SUBCOLLECTIONS.CommonFeed)
                .doc(feedItem.id),
              {
                "data.lastMessage.ownerType": DiscussionMessageOwnerType.User,
              }
            );
          }
        })
      );
      batches.push(batch);
    })
  );

  return await Promise.all(batches.map((batch) => batch.commit()));
};

(async () => await migration())();
