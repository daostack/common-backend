import { Timestamp } from "firebase-admin/firestore";
import { CommonUpdate } from "../../../shared/interfaces";
import { CommonsCollection } from "./CommonsCollection";
import {
  DbOperationConfig,
  DbOperationType,
  updateOperation,
} from "../../../util";

/**
 * Updates the common in the backing store
 *
 * Not usable to update balance related properties
 *
 * @param common - The updated common
 */
export const update = async (
  common: CommonUpdate,
  commonId: string,
  setUpdatedAt = true,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
): Promise<CommonUpdate> => {
  delete common.balance;
  delete common.reservedBalance;
  delete common.raised;

  const updatingCommonEntity: { updatedAt?: Timestamp } & CommonUpdate = {
    ...common,
  };

  if (setUpdatedAt) {
    updatingCommonEntity.updatedAt = Timestamp.now();
  }
  await updateOperation(
    dbConfig,
    CommonsCollection.doc(commonId),
    updatingCommonEntity
  );

  return updatingCommonEntity;
};
