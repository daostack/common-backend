import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { CommonFeedObjectUserUnique } from "../shared/interfaces";

const migration = async () => {
  const commonDocs = (await db.collection(COLLECTIONS.Commons).get()).docs;

  await Promise.all(
    commonDocs.map(async (commonDoc) => {
      await db
        .collection(COLLECTIONS.Commons)
        .doc(commonDoc.id)
        .collection(SUBCOLLECTIONS.CommonFeedObjectUserUniqueIndex)
        .get()
        .then((snapshot) => {
          snapshot.docs.forEach((doc) => {
            doc.ref.delete();
          });
        });

      const seenObjects = new Set<string>();
      const feedUserUniqueSnap = await commonDoc.ref
        .collection(SUBCOLLECTIONS.CommonFeedObjectUserUnique)
        .get();
      await Promise.all(
        feedUserUniqueSnap.docs.map(async (feedUserUniqueDoc) => {
          const feedUserUnique =
            feedUserUniqueDoc.data() as CommonFeedObjectUserUnique;
          const objectId = `${feedUserUnique.feedObjectId}_${feedUserUnique.userId}`;
          if (seenObjects.has(feedUserUnique.userId)) {
            console.log(
              `Deleting duplicate feed user unique object ${feedUserUnique.id} for common ${commonDoc.id}`
            );
            await feedUserUniqueDoc.ref.delete();
            return;
          }
          seenObjects.add(objectId);
          await db
            .collection(COLLECTIONS.Commons)
            .doc(commonDoc.id)
            .collection(SUBCOLLECTIONS.CommonFeedObjectUserUniqueIndex)
            .doc(objectId)
            .set({
              id: feedUserUnique.id,
            });
        })
      );
    })
  );
};

(async () => await migration())();
