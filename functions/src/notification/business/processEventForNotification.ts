import { eventToNotificationDefinitions } from "./eventToNotificationDefinitions";
import { IEvent } from "../../shared/interfaces";
import { notificationDb } from "../db";
import { userDb } from "../../users/db";
import { messaging } from "../../settings";
import { isNil } from "lodash";

export const processEventForNotification = async (
  event: IEvent
): Promise<boolean> => {
  const notificationDefinition = eventToNotificationDefinitions[event.type];
  const objectId = event.objectId;
  if (!notificationDefinition || isNil(objectId)) {
    return false;
  }

  const data = await notificationDefinition.data(objectId, event.userId);
  const message = await notificationDefinition.fcmMessage(data);
  const userFilter = (await notificationDefinition.userFilter(data)).push;

  if (userFilter.length === 0) {
    return false;
  }

  await notificationDb.add({
    eventType: event.type,
    userFilter,
    seen: [],
    data: { ...message.notification, id: objectId },
  });

  const users = await userDb.getMany({ ids: userFilter });
  const fcmTokens = users.flatMap((user) => {
    return user.fcmTokens || [];
  });

  if (fcmTokens.length > 0) {
    await messaging.sendEachForMulticast({
      tokens: fcmTokens,
      ...message,
    });
  }

  return true;
};
