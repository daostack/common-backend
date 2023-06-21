import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import {
  CommonFeedObject,
  FeedItemFollow,
  InboxItem,
} from "../shared/interfaces";

const migration = async () => {
  const batches: FirebaseFirestore.WriteBatch[] = [];

  const users = (await db.collection(COLLECTIONS.Users).get()).docs;

  await Promise.all(
    users.map(async (user) => {
      const batch = db.batch();
      const follows = (
        await db
          .collection(COLLECTIONS.Users)
          .doc(user.id)
          .collection(SUBCOLLECTIONS.FeedItemFollows)
          .get()
      ).docs.map((doc) => doc.data() as FeedItemFollow);
      const deletedFeedItems: string[] = [];
      await Promise.all(
        follows.map(async (follow) => {
          const feedItem = (
            await db
              .collection(COLLECTIONS.Commons)
              .doc(follow.commonId)
              .collection(SUBCOLLECTIONS.CommonFeed)
              .doc(follow.feedItemId)
              .get()
          )?.data() as CommonFeedObject | undefined;

          if (!feedItem) {
            console.log("Deleting follow", user.id, follow.id);
            deletedFeedItems.push(follow.id);
            batch.delete(
              db
                .collection(COLLECTIONS.Users)
                .doc(user.id)
                .collection(SUBCOLLECTIONS.FeedItemFollows)
                .doc(follow.id)
            );
          }
        })
      );

      const userInboxItems = (
        await db
          .collection(COLLECTIONS.Users)
          .doc(user.id)
          .collection(SUBCOLLECTIONS.Inbox)
          .get()
      ).docs.map((doc) => [doc.id, doc.data() as InboxItem] as const);
      await Promise.all(
        userInboxItems.map(async ([inboxItemId, inboxItem]) => {
          const isFollow = inboxItem.type === "FeedItemFollow";
          if (!isFollow || !deletedFeedItems.includes(inboxItem.itemId)) {
            return;
          }
          console.log("Deleting inbox", user.id, inboxItemId);
          batch.delete(
            db
              .collection(COLLECTIONS.Users)
              .doc(user.id)
              .collection(SUBCOLLECTIONS.Inbox)
              .doc(inboxItemId)
          );
        })
      );
      batches.push(batch);
    })
  );

  await Promise.all(batches.map((batch) => batch.commit()));
};

(async () => await migration())();
