import { Timestamp } from "firebase-admin/firestore";
import { CommonFeedObjectUpdate } from "../../../shared/interfaces";
import { CommonFeedSubcollection } from "./CommonFeedSubcollection";

/**
 *
 * @param commonFeedObjectUpdateId the id of the object type - the `data.id` not the id of the feed object
 */
export const update = async (
  commonFeedObjectUpdate: CommonFeedObjectUpdate,
  commonFeedObjectUpdateId: string,
  commonId: string,
  setUpdatedAt = true
) => {
  if (!commonId) return undefined;

  const updatingCommonEntity = {
    ...commonFeedObjectUpdate,
  };

  if (setUpdatedAt)
    (updatingCommonEntity.updatedAt = Timestamp.now()),
      await Promise.all(
        (
          await CommonFeedSubcollection(commonId)
            .where("data.id", "==", commonFeedObjectUpdateId)
            .where("isDeleted", "==", false)
            .get()
        ).docs.map(async (object) =>
          object.ref.set(updatingCommonEntity, { merge: true })
        )
      );

  return updatingCommonEntity;
};
