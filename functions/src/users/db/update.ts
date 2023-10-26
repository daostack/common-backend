import { Timestamp } from "firebase-admin/firestore";

import { User } from "../../shared/interfaces";
import { UserCollection } from "./UserCollection";
import {
  DbOperationConfig,
  DbOperationType,
  updateOperation,
} from "../../util";

export const updateUser = async (
  userId: string,
  changes: Partial<User>,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const userDoc = {
    uid: userId,
    updatedAt: Timestamp.now(),
    ...changes,
  };

  await updateOperation(dbConfig, UserCollection.doc(userDoc.uid), userDoc);

  return userDoc;
};
