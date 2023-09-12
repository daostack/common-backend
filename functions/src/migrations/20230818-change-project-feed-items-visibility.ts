import { CommonFeedSubcollection } from "../commons/db/commonFeed/CommonFeedSubcollection";
import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { FeedObjectTypes } from "../shared/interfaces";

const migration = async () => {
  const commonDocs = (await db.collection(COLLECTIONS.Commons).get()).docs;

  await Promise.all(
    commonDocs.map(async (commonDoc) => {
      const feedItemDocs = (
        await CommonFeedSubcollection(commonDoc.id)
          .where("data.type", "==", FeedObjectTypes.Project)
          .get()
      ).docs;
      await Promise.all(
        feedItemDocs.map(async (feedItemDoc) => {
          const feedItem = feedItemDoc.data();
          const projectId = feedItem.data.id;
          const common = (
            await db.collection(COLLECTIONS.Commons).doc(projectId).get()
          ).data();
          const parentCircleId = common?.directParent?.circleId;
          if (!parentCircleId) {
            throw new Error(
              `Project ${projectId} does not have a parent circle`
            );
          }
          await feedItemDoc.ref.update({
            circleVisibility: [parentCircleId],
          });
        })
      );
    })
  );
};

(async () => await migration())();
