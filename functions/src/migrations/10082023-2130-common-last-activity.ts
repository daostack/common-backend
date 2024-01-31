import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { Common } from "../shared/interfaces";

const migration = async () => {
  const commons = (await db.collection(COLLECTIONS.Commons).get()).docs.map(
    (doc) => doc.data() as Common
  );

  const batch = db.batch();

  await Promise.all(
    commons.map(async (common) => {
      if (!common.id || !common.governanceId) {
        return;
      }
      const lastUpdateFeedItem = (
        await db
          .collection(COLLECTIONS.Commons)
          .doc(common.id)
          .collection(SUBCOLLECTIONS.CommonFeed)
          .orderBy("updatedAt", "desc")
          .limit(1)
          .get()
      ).docs[0];

      if (lastUpdateFeedItem?.exists) {
        batch.set(
          db.collection(COLLECTIONS.Commons).doc(common.id),
          {
            lastActivity: lastUpdateFeedItem.data().updatedAt,
          },
          { merge: true }
        );
      }
    })
  );

  await batch.commit();
};

(async () => await migration())();
