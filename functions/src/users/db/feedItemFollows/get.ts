import { FeedItemFollow } from "../../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
  whereOperation,
} from "../../../util";
import { NotFoundError } from "../../../util/errors";
import { FeedItemFollowsSubcollection } from "./FeedItemFollowsSubcollection";

async function get(
  feedItemId: string,
  userId: string,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<FeedItemFollow | never>;
async function get(
  feedItemId: string,
  userId: string,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<FeedItemFollow | undefined>;
async function get(
  feedItemId: string,
  userId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  const collectionRef = FeedItemFollowsSubcollection(userId);
  const notFound = () => {
    return new NotFoundError(`feedItemId: ${feedItemId}`, collectionRef.path);
  };
  if (!feedItemId) {
    throw notFound();
  }

  const feedItemFollow = await whereOperation(
    dbConfig,
    collectionRef.where("feedItemId", "==", feedItemId).limit(1)
  ).then((snapshot) => snapshot.docs[0]);

  if (throws === true) {
    if (feedItemFollow?.exists) return feedItemFollow.data();
    else throw notFound();
  }

  return feedItemFollow?.data();
}

async function getByObjectId(
  id: string,
  userId: string,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<FeedItemFollow | never>;
async function getByObjectId(
  id: string,
  userId: string,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<FeedItemFollow | undefined>;
async function getByObjectId(
  id: string,
  userId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  const collectionRef = FeedItemFollowsSubcollection(userId);
  const notFound = () => {
    return new NotFoundError(id, collectionRef.path);
  };

  const feedItemFollowDoc = await getOperation(dbConfig, collectionRef.doc(id));

  if (throws === true) {
    if (feedItemFollowDoc.exists) return feedItemFollowDoc.data();
    else throw notFound;
  }

  return feedItemFollowDoc.data();
}

export { get, getByObjectId };
