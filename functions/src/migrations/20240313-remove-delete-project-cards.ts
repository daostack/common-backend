import { CommonsCollection } from "../commons/db/common/CommonsCollection";
import { deleteCommonFeedObjectDocument } from "../commons/db/commonFeed/delete";
import { db } from "../settings";
import { COMMON_STATE, EVENT_TYPES, SUBCOLLECTIONS } from "../shared/enums";
import { CommonFeedObject, FeedObjectTypes } from "../shared/interfaces";
import { createEvent } from "../util";

const migration = async () => {
  const feedObjectDocs = (
    await db.collectionGroup(SUBCOLLECTIONS.CommonFeed).get()
  ).docs;
  await Promise.all(
    feedObjectDocs.map(async (feedObjectDoc) => {
      const feedObject = feedObjectDoc.data() as CommonFeedObject;
      if (feedObject.data.type !== FeedObjectTypes.Project) {
        return;
      }
      const common = await CommonsCollection.doc(feedObject.data.id).get();
      if (!common.exists) {
        console.log(feedObjectDoc.ref.path, "common dont exist");
      }
      if (common.data()?.state === COMMON_STATE.INACTIVE) {
        console.log(feedObjectDoc.ref.path, "common is inactive");
        await deleteCommonFeedObjectDocument(feedObjectDoc.ref as any);
        await createEvent({
          type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
          objectIds: [common.id, feedObjectDoc.id],
          data: {
            sourceAction: "delete",
          },
        });
      }
    })
  );
};

(async () => await migration())();
