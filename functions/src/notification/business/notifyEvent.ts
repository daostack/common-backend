import { isNil } from "lodash";
import { IEvent } from "../../shared/interfaces";
import { eventToEmailDefinitions } from "./eventToEmailDefinitions";
import { processEventForNotification } from "./processEventForNotification";

export const notifyEvent = async (event: IEvent) => {
  if (event.type in eventToEmailDefinitions) {
    const { objectId } = event;

    if (!isNil(objectId)) {
      await processEventForNotification(objectId, event);
    }
  }
};
