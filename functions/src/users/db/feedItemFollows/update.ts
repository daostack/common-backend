import { Timestamp } from "firebase-admin/firestore";
import { FeedItemFollow } from "../../../shared/interfaces";
import { RecursivePartial } from "../../../shared/utils";
import { FeedItemFollowsSubcollection } from "./FeedItemFollowsSubcollection";
import {
  DbOperationConfig,
  DbOperationType,
  NotFoundError,
  setOperation,
  whereOperation,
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

  const feedItemFollow = await whereOperation(
    dbConfig,
    collectionRef.where("feedItemId", "==", feedItemId).limit(1)
  ).then((snapshot) => snapshot.docs[0]);

  if (!feedItemFollow) {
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
