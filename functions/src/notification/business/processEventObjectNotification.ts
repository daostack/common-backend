// eslint-disable-next-line import/no-internal-modules
import { eventData } from "./event";
import { IEvent } from "../../shared/interfaces";
import { notificationDb } from "../db";

export const processEventObjectNotification = async (
  objectId: string,
  event: IEvent
): Promise<void> => {
  const currNotifyObj = eventData[event.type];
  if (currNotifyObj) {
    const currEventObject = await currNotifyObj.eventObject(objectId);
    const userFilter = await currNotifyObj.notifyUserFilter(currEventObject);

    await notificationDb.add({
      eventType: event.type,
      userFilter,
      seen: [],
      data: {},
    });
  }
};
