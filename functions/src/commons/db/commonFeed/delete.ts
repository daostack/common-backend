import { EVENT_TYPES } from "../../../shared/enums";
import { FeedObjectTypes } from "../../../shared/interfaces";
import { NotFoundError } from "../../../util";
import {
  DbOperationConfig,
  DbOperationType,
  createEvent,
  updateOperation,
  whereOperation,
} from "../../../util/db";
import { CommonFeedSubcollection } from "./CommonFeedSubcollection";

/**
 *
 * @param id the id of the object type - the `data.id` not the id of the feed object
 */
export const deleteCommonFeedObject = async (
  id: string,
  commonId: string,
  objectType?: FeedObjectTypes,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  if (!id) return undefined;
  if (!commonId) return undefined;

  logger.notice(`Deleting common feed object`, { id, commonId, objectType });

  let query = CommonFeedSubcollection(commonId).where("data.id", "==", id);
  if (objectType) {
    query = query.where("data.type", "==", objectType);
  }
  const feedObject = (await whereOperation(dbConfig, query)).docs[0];

  if (!feedObject) {
    throw new NotFoundError(
      `Common feed object with id ${id}${
        objectType ? `and object type ${objectType}` : ""
      } not found`
    );
  }

  await updateOperation(dbConfig, feedObject.ref, {
    isDeleted: true,
    deletedAt: new Date(),
    updatedAt: new Date(),
  });

  await createEvent(
    {
      type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
      objectIds: [commonId, feedObject.id],
    },
    dbConfig
  );
};
