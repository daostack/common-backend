import { EVENT_TYPES } from "../../../shared/enums";
import { FeedObjectTypes } from "../../../shared/interfaces";
import { createEvent } from "../../../util/db";
import { CommonFeedSubcollection } from "./CommonFeedSubcollection";

/**
 *
 * @param id the id of the object type - the `data.id` not the id of the feed object
 */
export const deleteCommonFeedObject = async (
  id: string,
  commonId: string,
  discussionId: string,
  objectType?: FeedObjectTypes
) => {
  if (!id) return undefined;
  if (!commonId) return undefined;

  logger.notice(`Deleting common feed object with ID: ${id}`);

  let query = CommonFeedSubcollection(commonId).where("data.id", "==", id);
  if (objectType) {
    query = query.where("data.type", "==", objectType);
  }
  const feedObjects = (await query.get()).docs;

  await Promise.all(
    feedObjects.map(async (feedObject) => {
      await feedObject.ref.update({
        isDeleted: true,
        deletedAt: new Date(),
        updatedAt: new Date(),
      });
      await createEvent({
        type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
        objectIds: [commonId, feedObject.id, discussionId],
      });
    })
  );
};
