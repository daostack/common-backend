import { eventToNotificationDefnitions } from "./eventToNotificationDefnitions";
import { IEvent } from "../../shared/interfaces";
import { notificationDb } from "../db";

export const processEventForNotification = async (
  objectId: string,
  event: IEvent
): Promise<void> => {
  const notificationDefinition = eventToNotificationDefnitions[event.type];

  if (notificationDefinition) {
    const data = await notificationDefinition.data(objectId);
    const notification = await notificationDefinition.notification(data);
    const userFilter = await notificationDefinition.userFilter(data);

    await notificationDb.add({
      eventType: event.type,
      userFilter,
      seen: [],
      data: { ...notification, id: objectId },
    });
  }
};
