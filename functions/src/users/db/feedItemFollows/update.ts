import { Timestamp } from "firebase-admin/firestore";
import { FeedItemFollow } from "../../../shared/interfaces";
import { RecursivePartial } from "../../../shared/utils";
import { FeedItemFollowsSubcollection } from "./FeedItemFollowsSubcollection";

export const update = async (
  feedItemFollowUpdate: RecursivePartial<FeedItemFollow>,
  feedItemFollowUpdateId: string,
  userId: string,
  setUpdatedAt = true
) => {
  if (!userId) return undefined;

  const updatingFeedItemFollowEntity = {
    ...feedItemFollowUpdate,
  };

  if (setUpdatedAt)
    (updatingFeedItemFollowEntity.updatedAt = Timestamp.now()),
      await Promise.all(
        (
          await FeedItemFollowsSubcollection(userId)
            .where("feedItemId", "==", feedItemFollowUpdateId)
            .get()
        ).docs.map(async (object) =>
          object.ref.set(updatingFeedItemFollowEntity, { merge: true })
        )
      );

  return updatingFeedItemFollowEntity;
};
