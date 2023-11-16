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
import { getDefaultTracer } from "../shared/utils";

export const eventSub = onDocumentCreated(
  { memory: "512MiB", document: `${COLLECTIONS.Events}/{eventId}` },
  (event) =>
    runTriggerMiddlewares(async () => {
      const tracer = getDefaultTracer();
      await tracer.startActiveSpan("OnEventCreated", async (span) => {
        if (!event.data) {
          throw new Error("Event snapshot is missing");
        }
        const eventRef = event.data.ref;
        try {
          const data = await processEventWithLease(eventRef);

          span.updateName(`OnEventCreated/${data.type}`);
          span.setAttribute("event.type", data.type);
          span.setAttribute("event.id", data.id);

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
          await completeEventLease(eventRef, "success");
        } catch (error) {
          logger.error("Error processing event", {
            eventId: eventRef.id,
            error,
          });
          await completeEventLease(eventRef, "error");
        } finally {
          span.end();
        }
      });
    })
);
