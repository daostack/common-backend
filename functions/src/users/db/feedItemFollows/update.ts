import { Timestamp } from "firebase-admin/firestore";
import { FeedItemFollow } from "../../../shared/interfaces";
import { RecursivePartial } from "../../../shared/utils";
import {
  FeedItemFollowsIndexSubcollection,
  FeedItemFollowsSubcollection,
} from "./FeedItemFollowsSubcollection";
import {
  DbOperationConfig,
  DbOperationType,
  NotFoundError,
  getOperation,
  setOperation,
} from "../../../util";
import { merge } from "lodash";

export const update = async (
  feedItemFollowUpdate: RecursivePartial<FeedItemFollow>,
  feedItemId: string,
  userId: string,
  setUpdatedAt: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
): Promise<FeedItemFollow> => {
  const collectionRef = FeedItemFollowsSubcollection(userId);
  const notFound = () => {
    return new NotFoundError(`feedItemId: ${feedItemId}`, collectionRef.path);
  };

  const updatingFeedItemFollowEntity = {
    ...feedItemFollowUpdate,
  };

  if (setUpdatedAt) {
    updatingFeedItemFollowEntity.updatedAt = Timestamp.now();
  }

  const uniqueKey = feedItemId;

  const feedItemFollowIndex = await getOperation(
    dbConfig,
    FeedItemFollowsIndexSubcollection(userId).doc(uniqueKey)
  ).then((snapshot) => snapshot.data());

  const feedItemFollow = feedItemFollowIndex
    ? await getOperation(
        dbConfig,
        FeedItemFollowsSubcollection(userId).doc(feedItemFollowIndex.id)
      )
    : undefined;

  if (!feedItemFollow || !feedItemFollow.exists) {
    throw notFound();
  }

  await setOperation(
    dbConfig,
    feedItemFollow.ref,
    updatingFeedItemFollowEntity,
    { merge: true }
  );

  return merge(feedItemFollow.data(), updatingFeedItemFollowEntity);
};
