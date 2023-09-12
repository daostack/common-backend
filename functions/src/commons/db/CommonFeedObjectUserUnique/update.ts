import { Timestamp, Transaction } from "firebase-admin/firestore";
import { CommonFeedObjectUserUniqueUpdate } from "../../../shared/interfaces";
import { CommonFeedObjectUserUniqueSubcollection } from "./CommonFeedObjectUserUniqueSubcollection";

export const update = async (
  commonFeedObjectUserUniqueUpdate: CommonFeedObjectUserUniqueUpdate,
  commonFeedObjectUpdateId: string,
  userId: string,
  commonId: string,
  setUpdatedAt = true
) => {
  if (!commonId) return undefined;

  const updatingCommonEntity: {
    updatedAt?: Timestamp;
  } & CommonFeedObjectUserUniqueUpdate = {
    ...commonFeedObjectUserUniqueUpdate,
  };

  if (setUpdatedAt)
    (updatingCommonEntity.updatedAt = Timestamp.now()),
      await Promise.all(
        (
          await CommonFeedObjectUserUniqueSubcollection(commonId)
            .where("feedObjectId", "==", commonFeedObjectUpdateId)
            .where("userId", "==", userId)
            .get()
        ).docs.map(async (object) =>
          object.ref.set(updatingCommonEntity, { merge: true })
        )
      );

  return updatingCommonEntity;
};

export const transactionalUpdate = (
  transaction: Transaction,
  commonId: string,
  id: string,
  commonFeedObjectUserUniqueUpdate: CommonFeedObjectUserUniqueUpdate,
  setUpdatedAt = true
) => {
  if (!commonId) return undefined;

  const updatingCommonEntity: {
    updatedAt?: Timestamp;
  } & CommonFeedObjectUserUniqueUpdate = {
    ...commonFeedObjectUserUniqueUpdate,
  };

  if (setUpdatedAt) {
    updatingCommonEntity.updatedAt = Timestamp.now();
  }

  transaction.update(
    CommonFeedObjectUserUniqueSubcollection(commonId).doc(id),
    updatingCommonEntity
  );

  return updatingCommonEntity;
};
