import { isNil } from "lodash";
import { IEvent } from "../../shared/interfaces";
import { processEventForNotification } from "./processEventForNotification";
import { eventToNotificationDefinitions } from "./eventToNotificationDefinitions";

export const notifyEvent = async (event: IEvent) => {
  if (event.type in eventToNotificationDefinitions) {
    const { objectId } = event;

    if (!isNil(objectId)) {
      await processEventForNotification(objectId, event);
    }
  }
};
