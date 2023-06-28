import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import {
  CommonFeedObject,
  CommonFeedObjectUserUnique,
  LastSeenEntity,
} from "../shared/interfaces";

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

      const commonFeedsUserUnique = (
        await db
          .collectionGroup(SUBCOLLECTIONS.CommonFeedObjectUserUnique)
          .where("userId", "==", userId)
          .get()
      ).docs;

      await Promise.all(
        commonFeedsUserUnique.map(async (userUniqueDoc) => {
          const userUniqueObj =
            userUniqueDoc.data() as CommonFeedObjectUserUnique;
          const feedObject = await db
            .collection(COLLECTIONS.Commons)
            .doc(userUniqueObj.commonId)
            .collection(SUBCOLLECTIONS.CommonFeed)
            .doc(userUniqueObj.feedObjectId)
            .get()
            .then((snap) => snap.data() as CommonFeedObject | undefined);

          if (feedObject) {
            const lastMessage = await db
              .collection(COLLECTIONS.DiscussionMessage)
              .where("discussionId", "==", feedObject.data.id)
              .orderBy("createdAt", "desc")
              .limit(1)
              .get()
              .then((snap) => snap.docs[0]?.data());

            await userUniqueDoc.ref.set(
              {
                count: 0,
                ...(userUniqueObj.lastSeen &&
                  lastMessage && {
                    lastSeen: {
                      type: LastSeenEntity.DiscussionMessage,
                      id: lastMessage.id,
                    },
                  }),
              },
              { merge: true }
            );
          } else {
            console.log(
              "feed object not found",
              userUniqueObj.commonId,
              userUniqueObj.feedObjectId
            );
          }
        })
      );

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
              count: 0,
            },
            { merge: true }
          );
        })
      );
    })
  );
};

resetUsersCounters()
  .then(() => {
    console.log("Done");
  })
  .catch((error) => {
    console.log(error);
  });
