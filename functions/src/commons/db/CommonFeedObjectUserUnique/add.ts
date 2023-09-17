import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";
import {
  BaseEntity,
  CommonFeedObjectUserUnique,
} from "../../../shared/interfaces";
import { CommonFeedObjectUserUniqueSubcollection } from "./CommonFeedObjectUserUniqueSubcollection";
import {
  DbOperationConfig,
  DbOperationType,
  setOperation,
  whereOperation,
} from "../../../util";

export const add = async (
  commonFeedObjectUserUnique: Omit<
    CommonFeedObjectUserUnique,
    "commonId" | keyof Omit<BaseEntity, "createdAt">
  >,
  commonId: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  if (!commonId) return undefined;

  const existingObjects =
    (
      await whereOperation(
        dbConfig,
        CommonFeedObjectUserUniqueSubcollection(commonId)
          .where("feedObjectId", "==", commonFeedObjectUserUnique.feedObjectId)
          .where("userId", "==", commonFeedObjectUserUnique.userId)
      )
    ).docs || [];
  if (existingObjects[0]) return existingObjects[0].data();

  const id = v4();

  const commonFeedObjectUserUniqueDoc: CommonFeedObjectUserUnique = {
    ...commonFeedObjectUserUnique,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id,
    commonId,
  };

  await setOperation(
    dbConfig,
    CommonFeedObjectUserUniqueSubcollection(commonId).doc(id),
    commonFeedObjectUserUniqueDoc
  );

  return commonFeedObjectUserUniqueDoc;
};
