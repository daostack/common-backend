import { FeedItemFollowsSubcollection } from "./FeedItemFollowsSubcollection";

export const deleteFeedItemFollow = async (id: string, userId: string) => {
  if (!id) return undefined;
  if (!userId) return undefined;

  logger.notice(`Deleting feed item follow with feed object ID: ${id}`);

  const feedObjects = (
    await FeedItemFollowsSubcollection(userId)
      .where("feedItemId", "==", id)
      .get()
  ).docs;

  await Promise.all(
    feedObjects.map(async (feedObject) => feedObject.ref.delete())
  );

  return id;
};
