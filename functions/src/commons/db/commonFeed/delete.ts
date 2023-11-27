import { DocumentReference } from "firebase-admin/firestore";
import { EVENT_TYPES } from "../../../shared/enums";
import { CommonFeedObject, FeedObjectTypes } from "../../../shared/interfaces";
import { NotFoundError } from "../../../util";
import {
  DbOperationConfig,
  DbOperationType,
  createEvent,
  updateOperation,
  whereOperation,
} from "../../../util/db";
import { CommonFeedSubcollection } from "./CommonFeedSubcollection";

export const deleteCommonFeedObjectDocument = async (
  docRef: DocumentReference<CommonFeedObject>,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const commonId = docRef.parent.parent?.id;
  if (!commonId) {
    throw new NotFoundError(
      `Common feed object with id ${docRef.id} not found - parent not found`
    );
  }
  await updateOperation(dbConfig, docRef, {
    isDeleted: true,
    deletedAt: new Date(),
    updatedAt: new Date(),
  });

  await createEvent(
    {
      type: EVENT_TYPES.COMMON_FEED_ITEM_DELETED,
      objectIds: [commonId, docRef.id],
    },
    dbConfig
  );
};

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

  await deleteCommonFeedObjectDocument(feedObject.ref, dbConfig);
};
