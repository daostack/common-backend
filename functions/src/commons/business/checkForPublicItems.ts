import { db } from "../../settings";
import { SUBCOLLECTIONS } from "../../shared/enums";
import { commonsDb } from "../db/common";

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
