import { eventToNotificationDefnitions } from "./eventToNotificationDefnitions";
import { IEvent } from "../../shared/interfaces";
import { notificationDb } from "../db";

export const processEventForNotification = async (
  objectId: string,
  event: IEvent
): Promise<void> => {
  const notificationDefinition = eventToNotificationDefnitions[event.type];

  if (notificationDefinition) {
    const notificationData = await notificationDefinition.data(objectId);
    const userFilter = await notificationDefinition.userFilter(
      notificationData
    );

    await notificationDb.add({
      eventType: event.type,
      userFilter,
      seen: [],
      data: {},
    });
  }
};
