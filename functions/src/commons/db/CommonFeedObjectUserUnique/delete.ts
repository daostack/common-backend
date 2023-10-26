import { InboxItemsIndexSubcollection } from "../../../users/db/inbox/InboxCollection";
import {
  AnyTransactionOperationConfig,
  deleteOperation,
  whereOperation,
} from "../../../util";
import { CommonFeedObjectUserUniqueSubcollection } from "./CommonFeedObjectUserUniqueSubcollection";

export const deleteFeedObjectUserUnique = async (
  feedObjectId: string,
  userId: string,
  commonId: string,
  dbConfig: AnyTransactionOperationConfig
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

  const uniqueFeedObjectData = uniqueFeedObject?.data();

  if (uniqueFeedObject && uniqueFeedObjectData) {
    await deleteOperation(dbConfig, uniqueFeedObject.ref);
    const uniqueKey = `${uniqueFeedObjectData.feedObjectId}_${uniqueFeedObjectData.userId}`;
    await deleteOperation(
      dbConfig,
      InboxItemsIndexSubcollection(commonId).doc(uniqueKey)
    );
  }
};
