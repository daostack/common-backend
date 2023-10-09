import {
  DbOperationConfig,
  DbOperationType,
  deleteOperation,
  whereOperation,
} from "../../../util";
import { CommonFeedObjectUserUniqueSubcollection } from "./CommonFeedObjectUserUniqueSubcollection";

export const deleteFeedObjectUserUnique = async (
  feedObjectId: string,
  userId: string,
  commonId: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  if (!feedObjectId) return undefined;
  if (!commonId) return undefined;

  logger.notice(
    `Deleting common feed object user unique with feedObjectId: ${feedObjectId}`
  );

  const uniqueFeedObject = (
    await whereOperation(
      dbConfig,
      CommonFeedObjectUserUniqueSubcollection(commonId)
        .where("feedObjectId", "==", feedObjectId)
        .where("userId", "==", userId)
    )
  ).docs[0];

  if (uniqueFeedObject) {
    await deleteOperation(dbConfig, uniqueFeedObject.ref);
  }
};
