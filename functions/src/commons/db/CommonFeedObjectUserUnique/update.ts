import { Timestamp } from "firebase-admin/firestore";
import { CommonFeedObjectUserUniqueUpdate } from "../../../shared/interfaces";
import { CommonFeedObjectUserUniqueSubcollection } from "./CommonFeedObjectUserUniqueSubcollection";
import {
  DbOperationConfig,
  DbOperationType,
  updateOperation,
} from "../../../util";

export const update = async (
  commonId: string,
  id: string,
  commonFeedObjectUserUniqueUpdate: CommonFeedObjectUserUniqueUpdate,
  setUpdatedAt = true,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const updatingCommonEntity: {
    updatedAt?: Timestamp;
  } & CommonFeedObjectUserUniqueUpdate = {
    ...commonFeedObjectUserUniqueUpdate,
  };

  if (setUpdatedAt) {
    updatingCommonEntity.updatedAt = Timestamp.now();
  }

  await updateOperation(
    dbConfig,
    CommonFeedObjectUserUniqueSubcollection(commonId).doc(id),
    updatingCommonEntity
  );

  return updatingCommonEntity;
};
