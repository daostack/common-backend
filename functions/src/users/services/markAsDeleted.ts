import { getAuth } from "firebase-admin/auth";
import { User } from "../../shared/interfaces";
import { userDb } from "../db";
import { db } from "../../settings";
import { DbOperationConfig, DbOperationType, createEvent } from "../../util";
import { EVENT_TYPES } from "../../shared/enums";

export const markAsDeleted = async (user: User) => {
  await db.runTransaction(async (transaction) => {
    const dbConfig: DbOperationConfig = {
      transaction,
      type: DbOperationType.Transaction,
    };
    await userDb.update(user.uid, { deleted: true }, dbConfig);
    await createEvent({
      type: EVENT_TYPES.USER_DELETED,
      objectId: user.uid,
      userId: user.uid,
    });
  });
  await getAuth().deleteUser(user.uid);
  return true;
};
