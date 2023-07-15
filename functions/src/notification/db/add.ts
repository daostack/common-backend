import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";
import { Notification, BaseEntity } from "../../shared/interfaces";
import { NotificationCollection } from "./NotificationCollection";

export const add = async (
  notification: Omit<Notification, keyof BaseEntity>
) => {
  const id = v4();

  const notificationDoc = {
    ...notification,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id,
  };

  await NotificationCollection.doc(id).set(notificationDoc);

  return notificationDoc;
};
