import { db } from "../../settings";
import { SUBCOLLECTIONS } from "../../shared/enums";

export const checkForPublicItems = async (
  commonId: string
): Promise<boolean> => {
  return !(
    await db
      .collectionGroup(SUBCOLLECTIONS.CommonFeed)
      .where("isDeleted", "==", false)
      .where("commonId", "==", commonId)
      .where("circleVisibility", "==", [])
      .get()
  ).empty;
};
