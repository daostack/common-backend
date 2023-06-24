import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";

export const resetUsersCounters = async () => {
  const users = (await db.collection(COLLECTIONS.Users).get()).docs;

  await Promise.all(
    users.map(async (user) => {
      const userId = user.id;

      const feedItemFollows = (
        await db
          .collectionGroup(SUBCOLLECTIONS.FeedItemFollows)
          .where("userId", "==", userId)
          .get()
      ).docs;

      await user.ref.set(
        {
          inboxCounter: 0,
        },
        { merge: true }
      );

      await Promise.all(
        feedItemFollows.map(async (feedItemFollow) => {
          await feedItemFollow.ref.set(
            {
              count: true,
            },
            { merge: true }
          );
        })
      );
    })
  );
};
