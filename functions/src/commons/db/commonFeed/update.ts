import { Timestamp } from "firebase-admin/firestore";
import { CommonFeedObjectUpdate } from "../../../shared/interfaces";
import { CommonFeedSubcollection } from "./CommonFeedSubcollection";
import {
  DbOperationConfig,
  DbOperationType,
  NotFoundError,
  updateOperation,
  whereOperation,
} from "../../../util";
import flat from "flat";

/**
 *
 * @param commonFeedObjectUpdateId the id of the object type - the `data.id` not the id of the feed object
 */
export const update = async (
  commonFeedObjectUpdate: CommonFeedObjectUpdate,
  commonFeedObjectUpdateId: string,
  commonId: string,
  setUpdatedAt = true,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  if (!commonId) return undefined;

  const updatingCommonEntity = {
    ...commonFeedObjectUpdate,
  };

  if (setUpdatedAt) {
    updatingCommonEntity.updatedAt = Timestamp.now();
  }

  const feedObject = (
    await whereOperation(
      dbConfig,
      CommonFeedSubcollection(commonId)
        .where("data.id", "==", commonFeedObjectUpdateId)
        .where("isDeleted", "==", false)
    )
  ).docs[0];

  if (!feedObject) {
    throw new NotFoundError(
      `Common feed object with id ${commonFeedObjectUpdateId} not found`
    );
  }

  await updateOperation(dbConfig, feedObject.ref, flat(updatingCommonEntity));

  return updatingCommonEntity;
};
