import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";

const migration = async () => {
  const commons = (await db.collection(COLLECTIONS.Commons).get()).docs;

  await Promise.all(
    commons.map(async (common) => {
      const feedItems = (
        await db
          .collection(COLLECTIONS.Commons)
          .doc(common.id)
          .collection(SUBCOLLECTIONS.CommonFeed)
          .get()
      ).docs;

      return Promise.all(
        feedItems.map(async (feedItem) => {
          await feedItem.ref.update({
            commonId: common.id,
          });
        })
      );
    })
  );
};

(async () => {
  await migration();
})();
