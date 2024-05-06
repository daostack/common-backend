import { QueryDocumentSnapshot } from "firebase-admin/firestore";
import { db } from "../settings";
import { SUBCOLLECTIONS } from "../shared/enums";
import { CommonFeedObject } from "../shared/interfaces";
import pLimit from "p-limit";
import { governanceDb } from "../governance/db";

const migration = async () => {
  const feedItemDocs = (
    await db.collectionGroup(SUBCOLLECTIONS.CommonFeed).get()
  ).docs as unknown as QueryDocumentSnapshot<CommonFeedObject>[];

  const limit = pLimit(5);

  await Promise.all(
    feedItemDocs.map((feedItemDoc) =>
      limit(async () => {
        const commonId = feedItemDoc.ref.parent.parent?.id;
        if (!commonId) {
          return;
        }
        const governance = await governanceDb.get({ commonId }, false);
        if (!governance) {
          return;
        }

        const feedItem = feedItemDoc.data();
        const circleIds = Object.values(governance.circles).map(
          (circle) => circle.id
        );

        const invalidCircleIds = feedItem.circleVisibility.filter(
          (circleId) => !circleIds.includes(circleId)
        );
        if (invalidCircleIds.length > 0 && circleIds[0]) {
          console.log(
            `Fixing circle visibility for feed item ${feedItemDoc.id} in common ${commonId}`
          );
          await feedItemDoc.ref.update({
            circleVisibility: [circleIds[0]],
          });
        }
      })
    )
  );
};

(async () => await migration())();
