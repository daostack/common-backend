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
      const commonPinnedItemsIds =
        common.pinnedFeedItems?.map((item) => item.feedObjectId) ?? [];

      let query = db
        .collectionGroup(SUBCOLLECTIONS.CommonFeed)
        .where("isDeleted", "==", false)
        .where("commonId", "==", common.id)
        .where("circleVisibility", "==", []);

      if (commonPinnedItemsIds.length) {
        query = query.where("id", "not-in", commonPinnedItemsIds);
      }
      const hasPublicItems = !(await query.get()).empty;

      batch.update(db.collection(COLLECTIONS.Commons).doc(common.id), {
        hasPublicItems,
      });
    })
  );

  await batch.commit();
};

(async () => await migration())();
