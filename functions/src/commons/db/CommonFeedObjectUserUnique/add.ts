import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";
import {
  BaseEntity,
  CommonFeedObjectUserUnique,
} from "../../../shared/interfaces";
import { CommonFeedObjectUserUniqueSubcollection } from "./CommonFeedObjectUserUniqueSubcollection";

export const add = async (
  commonFeedObjectUserUnique: Omit<
    CommonFeedObjectUserUnique,
    "commonId" | keyof Omit<BaseEntity, "createdAt">
  >,
  commonId: string
) => {
  if (!commonId) return undefined;

  const existingObjects =
    (
      await CommonFeedObjectUserUniqueSubcollection(commonId)
        .where("feedObjectId", "==", commonFeedObjectUserUnique.feedObjectId)
        .where("userId", "==", commonFeedObjectUserUnique.userId)
        .get()
    ).docs || [];
  if (existingObjects[0]) return existingObjects[0].data();

  const id = v4();

  const commonFeedObjectUserUniqueDoc: CommonFeedObjectUserUnique = {
    ...commonFeedObjectUserUnique,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id,
    commonId,
  };

  await CommonFeedObjectUserUniqueSubcollection(commonId)
    .doc(id)
    .set(commonFeedObjectUserUniqueDoc);

  return commonFeedObjectUserUniqueDoc;
};
