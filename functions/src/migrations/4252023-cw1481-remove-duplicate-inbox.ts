import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums/COLLECTIONS";
import { User } from "../shared/interfaces";
import { FeedItemFollow } from "../shared/interfaces/user/FeedItemFollow";

const migration = async () => {
  const clearInbox = async () => {
    const batches: FirebaseFirestore.WriteBatch[] = [];

    const users = (await db.collection(COLLECTIONS.Users)
      .get()).docs.map(
        (doc) => doc.data() as User
      );

    await Promise.all(
      users.map(async (user) => {
        const batch = db.batch();

        const feedItemFollows = (await db.collection(COLLECTIONS.Users).doc(user.uid).collection(SUBCOLLECTIONS.FeedItemFollows)
          .get()).docs.map(
            (doc) => [doc.id, doc.data() as FeedItemFollow] as const
          );
        
        const seenSet = new Set();
        for (const feedItemFollow of feedItemFollows) {
          if (seenSet.has(feedItemFollow[1].feedItemId)) {
            batch.delete(db.collection(COLLECTIONS.Users).doc(user.uid).collection(SUBCOLLECTIONS.FeedItemFollows).doc(feedItemFollow[0]));
          }
          seenSet.add(feedItemFollow[1].feedItemId);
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
