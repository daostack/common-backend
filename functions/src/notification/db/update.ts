import { Timestamp } from "firebase-admin/firestore";
import { NotificationCollection } from "./NotificationCollection";
import { Notification, BaseEntity } from "../../shared/interfaces";

export type NotificationUpdate = Partial<Omit<Notification, keyof BaseEntity>>;

export const update = async (
  notificationUpdate: { updatedAt?: Timestamp } & NotificationUpdate,
  notificationId: string,
  setUpdatedAt = true
): Promise<NotificationUpdate> => {
  if (setUpdatedAt) {
    notificationUpdate.updatedAt = Timestamp.now();
  }

  await NotificationCollection.doc(notificationId).set(notificationUpdate, {
    merge: true,
  });

  return notificationUpdate;
};
