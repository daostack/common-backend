import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";
import {
  BaseEntity,
  CommonFeedObject,
  SoftDeleteEntity,
} from "../../../shared/interfaces";
import { CommonFeedSubcollection } from "./CommonFeedSubcollection";
import {
  ArgumentError,
  DbOperationConfig,
  DbOperationType,
  setOperation,
} from "../../../util";

export const add = async (
  commonFeedObject: Omit<
    CommonFeedObject,
    | keyof Omit<BaseEntity, "createdAt">
    | keyof Omit<SoftDeleteEntity, "deletedAt">
  >,
  commonId: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  if (!commonId) {
    throw new ArgumentError("commonId", commonId);
  }

  const id = v4();

  const commonFeedObjectDoc: CommonFeedObject = {
    ...commonFeedObject,
    isDeleted: false,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id,
  };

  await setOperation(
    dbConfig,
    CommonFeedSubcollection(commonId).doc(id),
    commonFeedObjectDoc
  );

  return commonFeedObjectDoc;
};
