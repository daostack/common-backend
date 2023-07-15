import { db } from "../../settings";
import { SUBCOLLECTIONS } from "../../shared/enums";
import { FeedItemFollow } from "../../shared/interfaces";
import { isDefined, createDeleteBatches } from "../../util";

export const unfollowByCommonIds = async (
  userId: string,
  commonIds: string[]
) => {
  const feedItemFollows = (
    await db
      .collectionGroup(SUBCOLLECTIONS.FeedItemFollows)
      .where("userId", "==", userId)
      .where("commonId", "in", commonIds)
      .get()
  ).docs.map((doc) => doc.data() as FeedItemFollow);

  if (feedItemFollows?.length) {
    // get inbox items and commonFeedObjects document references by feedItemFollow id
    const inboxItemDocRefs = (
      await Promise.all(
        feedItemFollows.map(
          async (feedItemFollow) =>
            (
              await db
                .collection(SUBCOLLECTIONS.Inbox)
                .where("itemId", "==", feedItemFollow.id)
                .get()
            ).docs[0]?.ref
        )
      )
    ).filter(isDefined);

    const commonFeedObjectDocRefs = (
      await Promise.all(
        feedItemFollows.map(
          async (feedItemFollow) =>
            (
              await db
                .collection(SUBCOLLECTIONS.CommonFeedObjectUserUnique)
                .where("feedObjectId", "==", feedItemFollow.feedItemId)
                .where("commonId", "==", feedItemFollow.commonId)
                .where("userId", "==", feedItemFollow.userId)
                .get()
            ).docs[0]?.ref
        )
      )
    ).filter(isDefined);

    // Get all the document references
    const allDocRefs = [...inboxItemDocRefs, ...commonFeedObjectDocRefs];

    // Create batches
    const batches = createDeleteBatches(allDocRefs);

    // Execute all delete operations
    await Promise.all(batches.map((batch) => batch.commit()));
  }
};
