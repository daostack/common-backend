import { ArgumentError, NotFoundError } from "../../util/errors";
import { NotificationCollection } from "./NotificationCollection";
import { Notification } from "../../shared/interfaces";

async function get(
  notificationId: string,
  throws: true
): Promise<Notification | never>;
async function get(
  notificationId: string,
  throws: false
): Promise<Notification | undefined>;
async function get(notificationId: string, throws: boolean) {
  if (!notificationId)
    throw new ArgumentError("notificationId", notificationId);

  const notification = await NotificationCollection.doc(notificationId).get();

  if (throws === true) {
    if (notification.exists) return notification.data() as Notification;
    else throw new NotFoundError(notificationId, "notification");
  }

  return notification?.data();
}
export { get };
