import { FeedItemFollow } from "../../../shared/interfaces";
import { NotFoundError } from "../../../util/errors";
import { FeedItemFollowsSubcollection } from "./FeedItemFollowsSubcollection";

async function get(
  id: string,
  userId: string,
  throws: true
): Promise<FeedItemFollow | never>;
async function get(
  id: string,
  userId: string,
  throws: false
): Promise<FeedItemFollow | undefined>;
async function get(id: string, userId: string, throws: boolean) {
  if (!id) return undefined;
  if (!userId) return undefined;

  const feedItemFollow =
    (
      await FeedItemFollowsSubcollection(userId)
        .where("feedItemId", "==", id)
        .get()
    ).docs || [];

  if (throws === true) {
    if (feedItemFollow[0]) return feedItemFollow[0].data() as FeedItemFollow;
    else throw new NotFoundError(id, "FeedItemFollow");
  }

  return feedItemFollow[0]?.data();
}

async function getByObjectId(
  id: string,
  userId: string,
  throws: true
): Promise<FeedItemFollow | never>;
async function getByObjectId(
  id: string,
  userId: string,
  throws: false
): Promise<FeedItemFollow | undefined>;
async function getByObjectId(id: string, userId: string, throws: boolean) {
  if (!id) return undefined;
  if (!userId) return undefined;

  const feedItemFollowDoc = await FeedItemFollowsSubcollection(userId)
    .doc(id)
    .get();

  if (throws === true) {
    if (feedItemFollowDoc.exists)
      return feedItemFollowDoc.data() as FeedItemFollow;
    else throw new NotFoundError(id, "FeedItemFollow");
  }

  return feedItemFollowDoc.exists ? feedItemFollowDoc.data() : undefined;
}

export { get, getByObjectId };
