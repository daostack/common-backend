import { CommonFeedObjectUserUniqueSubcollection } from "./CommonFeedObjectUserUniqueSubcollection";

export const deleteFeedObjectUserUnique = async (
  feedObjectId: string,
  userId: string,
  commonId: string
) => {
  if (!feedObjectId) return undefined;
  if (!commonId) return undefined;

  logger.notice(
    `Deleting common feed object user unique with feedObjectId: ${feedObjectId}`
  );

  const uniqueFeedObjects = (
    await CommonFeedObjectUserUniqueSubcollection(commonId)
      .where("feedObjectId", "==", feedObjectId)
      .where("userId", "==", userId)
      .get()
  ).docs;

  await Promise.all(
    uniqueFeedObjects.map(async (uniqueFeedObject) =>
      uniqueFeedObject.ref.delete()
    )
  );
};
