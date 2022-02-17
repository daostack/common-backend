import { db } from "../../util";
import { COLLECTIONS } from "../../shared/enums/COLLECTIONS";
import { addCommonHistory } from "./addCommonHistory";

export const commonHistoryCollection = db.collection(
  COLLECTIONS.CommonEditHistory
);

export const commonEditHistoryDb = {
  add: addCommonHistory,
};
