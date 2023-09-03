import { DocumentSnapshot } from "firebase-admin/firestore";
import {
  AnyTransactionOperationConfig,
  NotFoundError,
  deleteOperation,
  getOperation,
  whereOperation,
} from "../../../util";
import {
  FeedItemFollowsIndexSubcollection,
  FeedItemFollowsSubcollection,
} from "./FeedItemFollowsSubcollection";
import { getUniqueIndexId } from "./constraints";
import { FeedItemFollow } from "../../../shared/interfaces";

export const deleteFeedItemFollowDocument = async (
  feedItemFollowDoc: DocumentSnapshot<FeedItemFollow>,
  dbConfig: AnyTransactionOperationConfig
) => {
  const feedItemFollow = feedItemFollowDoc.data();
  if (!feedItemFollow) {
    throw new NotFoundError(
      feedItemFollowDoc.id,
      feedItemFollowDoc.ref.parent.path
    );
  }
  await deleteOperation(dbConfig, feedItemFollowDoc.ref);
  await deleteOperation(
    dbConfig,
    FeedItemFollowsIndexSubcollection(feedItemFollow.userId).doc(
      getUniqueIndexId(feedItemFollow.feedItemId)
    )
  );
};

export const deleteFeedItemFollow = async (
  feedItemId: string,
  userId: string,
  dbConfig: AnyTransactionOperationConfig
) => {
  const collectionRef = FeedItemFollowsSubcollection(userId);
  const notFound = () => {
    return new NotFoundError(`feedItemId: ${feedItemId}`, collectionRef.path);
  };

  if (!feedItemId) {
    throw notFound();
  }

  logger.notice(`Deleting feed item follow with feed object ID: ${feedItemId}`);

  const feedObject = await whereOperation(
    dbConfig,
    collectionRef.where("feedItemId", "==", feedItemId).limit(1)
  ).then((snapshot) => snapshot.docs[0]);

  if (!feedObject || !feedObject.exists) {
    throw notFound();
  }

  await deleteFeedItemFollowDocument(feedObject, dbConfig);
};

export const deleteFeedItemFollowByObjectId = async (
  id: string,
  userId: string,
  dbConfig: AnyTransactionOperationConfig
) => {
  const collectionRef = FeedItemFollowsSubcollection(userId);
  const notFound = () => {
    return new NotFoundError(id, collectionRef.path);
  };

  logger.notice(`Deleting feed item follow with object ID: ${id}`);

  const feedObject = await getOperation(dbConfig, collectionRef.doc(id));

  if (!feedObject.exists) {
    throw notFound();
  }

  await deleteFeedItemFollowDocument(feedObject, dbConfig);
};
