import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";

const migration = async () => {
  const userDocs = (await db.collection(COLLECTIONS.Users).get()).docs

  await Promise.all(
    userDocs.map(async (userDoc) => {
      await db
        .collection(COLLECTIONS.Users)
        .doc(userDoc.id)
        .collection(SUBCOLLECTIONS.FeedItemFollowsIndex)
        .get()
        .then((snapshot) => {
          snapshot.docs.forEach((doc) => {
            doc.ref.delete();
          });
        });

      await db
        .collection(COLLECTIONS.Users)
        .doc(userDoc.id)
        .collection(SUBCOLLECTIONS.InboxIndex)
        .get()
        .then((snapshot) => {
          snapshot.docs.forEach((doc) => {
            doc.ref.delete();
          });
        });

      const seenFollows = new Set<string>();
      const follows = await userDoc.ref
        .collection(SUBCOLLECTIONS.FeedItemFollows)
        .get();
      await Promise.all(
        follows.docs.map(async (followDoc) => {
          const follow = followDoc.data();
          if (seenFollows.has(follow.feedItemId)) {
            console.log(
              `Deleting duplicate follow ${followDoc.id} for user ${userDoc.id}`
            );
            await followDoc.ref.delete();
            await db
              .collection(COLLECTIONS.Users)
              .doc(userDoc.id)
              .collection(SUBCOLLECTIONS.Inbox)
              .where("itemId", "==", followDoc.id)
              .get()
              .then((snapshot) => {
                snapshot.docs.forEach((doc) => {
                  doc.ref.delete();
                });
              });
            return;
          }
          await db
            .collection(COLLECTIONS.Users)
            .doc(userDoc.id)
            .collection(SUBCOLLECTIONS.FeedItemFollowsIndex)
            .doc(follow.feedItemId)
            .set({
              id: followDoc.id,
            });
          seenFollows.add(follow.feedItemId);
        })
      );

      const inboxItems = await userDoc.ref
        .collection(SUBCOLLECTIONS.Inbox)
        .get();
      await Promise.all(
        inboxItems.docs.map(async (inboxDoc) => {
          const inboxItem = inboxDoc.data();
          const uniqueKey = `${inboxItem.type}_${inboxItem.itemId}`;
          await db
            .collection(COLLECTIONS.Users)
            .doc(userDoc.id)
            .collection(SUBCOLLECTIONS.InboxIndex)
            .doc(uniqueKey)
            .set({
              id: inboxDoc.id,
            });
        })
      );
    })
  );
};

(async () => await migration())();
