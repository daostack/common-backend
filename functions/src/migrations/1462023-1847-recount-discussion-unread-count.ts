import { DocumentReference } from "firebase-admin/firestore";
import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import {
  Common,
  CommonFeedObject,
  CommonFeedObjectUserUnique,
  DiscussionMessage,
  FeedObjectTypes,
  Proposal,
} from "../shared/interfaces";

const migration = async () => {
  const batches: FirebaseFirestore.WriteBatch[] = [];

  const commons = (await db.collection(COLLECTIONS.Commons).get()).docs.map(
    (doc) => doc.data() as Common
  );

  await Promise.all(
    commons.map(async (common) => {
      const batch = db.batch();

      const userUniqueObjs = (
        await db
          .collection(COLLECTIONS.Commons)
          .doc(common.id)
          .collection(SUBCOLLECTIONS.CommonFeedObjectUserUnique)
          .get()
      ).docs.map(
        (doc) =>
          [doc.ref, doc.data()] as [
            DocumentReference,
            CommonFeedObjectUserUnique
          ]
      );

      for (const [userUniqueObjRef, userUniqueObj] of userUniqueObjs) {
        const lastSeen = userUniqueObj.lastSeen;
        if (!lastSeen && userUniqueObj.count) {
          console.log("Updating to 0", userUniqueObjRef.id);
          batch.update(userUniqueObjRef, {
            count: 0,
          });
        } else if (lastSeen) {
          const lastSeenMessage = await db
            .collection(COLLECTIONS.DiscussionMessage)
            .doc(lastSeen.id)
            .get()
            .then((doc) => doc.data() as DiscussionMessage | undefined);
          const feedObject = await db
            .collection(COLLECTIONS.Commons)
            .doc(common.id)
            .collection(SUBCOLLECTIONS.CommonFeed)
            .doc(userUniqueObj.feedObjectId)
            .get()
            .then((snap) => snap.data() as CommonFeedObject | undefined);

          if (!lastSeenMessage || !feedObject) {
            console.log("Updating to 0", userUniqueObjRef.id);
            batch.update(userUniqueObjRef, {
              count: 0,
            });
          } else {
            let unreadCount: number | undefined;
            if (feedObject.data.type === FeedObjectTypes.Discussion) {
              unreadCount = await db
                .collection(COLLECTIONS.DiscussionMessage)
                .where("discussionId", "==", feedObject.data.id)
                .orderBy("createdAt", "desc")
                .endBefore(lastSeenMessage.createdAt)
                .count()
                .get()
                .then((snap) => snap.data().count);
            } else if (feedObject.data.type === FeedObjectTypes.Proposal) {
              const proposal = await db
                .collection(COLLECTIONS.Proposals)
                .doc(feedObject.data.id)
                .get()
                .then((snap) => snap.data() as Proposal | undefined);
              if (proposal) {
                unreadCount = await db
                  .collection(COLLECTIONS.DiscussionMessage)
                  .where("discussionId", "==", proposal.discussionId)
                  .orderBy("createdAt", "desc")
                  .endBefore(lastSeenMessage.createdAt)
                  .count()
                  .get()
                  .then((snap) => snap.data().count);
              }
            } else {
              console.log("Ignored type", feedObject.data.type);
            }

            if (
              unreadCount !== undefined &&
              unreadCount !== userUniqueObj.count
            ) {
              console.log(
                "Updating",
                `${common.id} ${userUniqueObjRef.id}`,
                "from",
                userUniqueObj.count,
                "to",
                unreadCount,
                "of type",
                feedObject.data.type
              );
              batch.update(userUniqueObjRef, {
                count: unreadCount,
              });
            }
          }
        }
      }
      batches.push(batch);
    })
  );

  return await Promise.all(batches.map((batch) => batch.commit()));
};

(async () => await migration())();
