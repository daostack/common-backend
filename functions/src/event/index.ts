import { runTriggerMiddlewares } from "../util";
import { COLLECTIONS } from "../shared/enums";
import { processEvent } from "./processEvent";
import { processEventForEmail } from "../notification/business";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { processEventForNotification } from "../notification/business/processEventForNotification";
import {
  completeEventLease,
  processEventWithLease,
} from "./utils/processWithLease";

export const eventSub = onDocumentCreated(
  `${COLLECTIONS.Events}/{eventId}`,
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) {
        throw new Error("Event snapshot is missing");
      }
      const eventRef = event.data.ref;
      const data = await processEventWithLease(eventRef);
      const notificationStatus = data.notificationStatus || {};
      await processEvent(data);

      const promises: Promise<void>[] = [];
      if (!data.notificationStatus?.email) {
        promises.push(
          processEventForEmail(data)
            .then(async (emailSent) => {
              notificationStatus.email = {
                result: emailSent ? "success" : "missing",
              };
            })
            .catch(async () => {
              notificationStatus.email = {
                result: "error",
              };
            })
        );
      }
      if (!data.notificationStatus?.push) {
        promises.push(
          processEventForNotification(data)
            .then(async (pushSent) => {
              notificationStatus.push = {
                result: pushSent ? "success" : "missing",
              };
            })
            .catch(async () => {
              notificationStatus.push = {
                result: "error",
              };
            })
        );
      }

      await Promise.allSettled(promises);
      await completeEventLease(eventRef);
    })
);
