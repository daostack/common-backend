import { db } from "../../settings";

import { COLLECTIONS } from "../../shared/enums";
import { INotificationModel } from "../../shared/interfaces";

export const markSeen = async (
  id: string,
  notification: INotificationModel,
  userId: string
) => {
  if (!Array.isArray(notification.seen)) notification.seen = [];
  notification.seen.push(userId);
  await db
    .collection(COLLECTIONS.Notification)
    .doc(id)
    .set(notification, { merge: true });
  return true;
};
