import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { User, FeedItemFollow, InboxItem } from "../shared/interfaces";

const migration = async () => {
  const clearInbox = async () => {
    const batches: FirebaseFirestore.WriteBatch[] = [];

    const users = (await db.collection(COLLECTIONS.Users).get()).docs.map(
      (doc) => doc.data() as User
    );

    await Promise.all(
      users.map(async (user) => {
        const batch = db.batch();

        const feedItemFollows = (
          await db
            .collection(COLLECTIONS.Users)
            .doc(user.uid)
            .collection(SUBCOLLECTIONS.FeedItemFollows)
            .get()
        ).docs.map((doc) => [doc.id, doc.data() as FeedItemFollow] as const);

        const followSeenSet = new Set();
        for (const feedItemFollow of feedItemFollows) {
          if (followSeenSet.has(feedItemFollow[1].feedItemId)) {
            console.log(`Deleting ${feedItemFollow[1].feedItemId}`);
            batch.delete(
              db
                .collection(COLLECTIONS.Users)
                .doc(user.uid)
                .collection(SUBCOLLECTIONS.FeedItemFollows)
                .doc(feedItemFollow[0])
            );
          }
          followSeenSet.add(feedItemFollow[1].feedItemId);
        }

        const inboxItems = (
          await db
            .collection(COLLECTIONS.Users)
            .doc(user.uid)
            .collection(SUBCOLLECTIONS.Inbox)
            .get()
        ).docs.map((doc) => [doc.id, doc.data() as InboxItem] as const);

        const inboxFollowSeenSet = new Set();
        const inboxChannelSeenSet = new Set();
        for (const [id, inboxItem] of inboxItems) {
          if (inboxItem.type === "ChatChannel") {
            if (inboxChannelSeenSet.has(inboxItem.itemId)) {
              console.log(`Deleting ${inboxItem.itemId}`);
              batch.delete(
                db
                  .collection(COLLECTIONS.Users)
                  .doc(user.uid)
                  .collection(SUBCOLLECTIONS.Inbox)
                  .doc(id)
              );
            }
            inboxChannelSeenSet.add(inboxItem.itemId);
          }
          if (inboxItem.type === "FeedItemFollow") {
            if (inboxFollowSeenSet.has(inboxItem.itemId)) {
              console.log(`Deleting ${inboxItem.itemId}`);
              batch.delete(
                db
                  .collection(COLLECTIONS.Users)
                  .doc(user.uid)
                  .collection(SUBCOLLECTIONS.Inbox)
                  .doc(id)
              );
            }
            inboxFollowSeenSet.add(inboxItem.itemId);
          }
        }

        batches.push(batch);
      })
    );

    return batches;
  };

  return await Promise.all(
    [...(await clearInbox())].map((batch) => batch.commit())
  );
};

(async () => await migration())();
