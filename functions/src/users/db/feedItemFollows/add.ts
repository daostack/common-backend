import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";
import { BaseEntity, FeedItemFollow } from "../../../shared/interfaces";
import {
  FeedItemFollowsIndexSubcollection,
  FeedItemFollowsSubcollection,
} from "./FeedItemFollowsSubcollection";
import {
  AlreadyExistsError,
  NonAtomicOperationConfig,
  NotFoundError,
  TransactionManagerOperationConfig,
  TransactionOperationConfig,
  getOperation,
  setOperation,
} from "../../../util";
import { CommonFeedSubcollection } from "../../../commons/db/commonFeed/CommonFeedSubcollection";

export const add = async (
  feedItemFollowData: Omit<
    FeedItemFollow,
    keyof BaseEntity | "userId" | "count" | "lastSeen" | "lastActivity"
  >,
  userId: string,
  dbConfig:
    | TransactionManagerOperationConfig
    | TransactionOperationConfig
    | NonAtomicOperationConfig
) => {
  const uniqueKey = feedItemFollowData.feedItemId;

  const feedItemFollowIndex = await getOperation(
    dbConfig,
    FeedItemFollowsIndexSubcollection(userId).doc(uniqueKey)
  ).then((snapshot) => snapshot.data());

  if (feedItemFollowIndex) {
    throw new AlreadyExistsError("FeedItemFollow");
  }

  const feedItem = await getOperation(
    dbConfig,
    CommonFeedSubcollection(feedItemFollowData.commonId).doc(
      feedItemFollowData.feedItemId
    )
  ).then((snapshot) => snapshot.data());
  if (!feedItem)
    throw new NotFoundError(feedItemFollowData.feedItemId, "CommonFeedObject");

  const id = v4();
  const feedItemFollow: FeedItemFollow = {
    ...feedItemFollowData,
    userId,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id,
    count: 0,
    lastSeen: Timestamp.now(),
    lastActivity: feedItem.updatedAt,
  };

  await setOperation(
    dbConfig,
    FeedItemFollowsIndexSubcollection(userId).doc(uniqueKey),
    {
      id: feedItemFollow.id,
    }
  );

  await setOperation(
    dbConfig,
    FeedItemFollowsSubcollection(userId).doc(id),
    feedItemFollow
  );

  return feedItemFollow;
};
