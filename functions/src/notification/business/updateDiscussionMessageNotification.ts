import { isNil } from "lodash";
import { notificationDb } from "../db";
import { COLLECTIONS, EVENT_TYPES } from "../../shared/enums";
import { eventToNotificationDefinitions } from "./eventToNotificationDefinitions";
import { db } from "../../settings";

export const updateDiscussionMessageNotification = async (
  messageId: string
) => {
  if (!isNil(messageId)) {
    const notificationDefinition =
      eventToNotificationDefinitions[EVENT_TYPES.MESSAGE_CREATED];

    if (isNil(notificationDefinition)) return;

    const data = await notificationDefinition.data(messageId);
    const notificationData = await notificationDefinition.notification(data);

    const notificationEntity = (
      await db
        .collection(COLLECTIONS.Notification)
        .where("data.id", "==", messageId)
        .get()
    ).docs[0];

    if (!isNil(notificationEntity)) {
      await notificationDb.update(
        {
          data: notificationData,
        },
        notificationEntity.id
      );
    }
  }
};
