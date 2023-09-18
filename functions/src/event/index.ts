import { runTriggerMiddlewares } from "../util";
import { IEvent } from "../shared/interfaces";
import { COLLECTIONS } from "../shared/enums";
import { processEvent } from "./processEvent";
import { processEventForEmail } from "../notification/business";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { DocumentReference, Timestamp } from "firebase-admin/firestore";
import { db } from "../settings";
import { processEventForNotification } from "../notification/business/processEventForNotification";

const LEASE_TIME = 1000 * 60 * 1; // 1 minutes

export const eventSub = onDocumentCreated(
  `${COLLECTIONS.Events}/{eventId}`,
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) {
        throw new Error("Event snapshot is missing");
      }
      const eventRef = event.data.ref;
      const data = await shouldRunWithLease(eventRef);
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
    })
);

function shouldRunWithLease(eventRef: DocumentReference) {
  return db.runTransaction(async (transaction) => {
    const eventDoc = await transaction.get(eventRef);

    if (!eventDoc.exists) {
      throw new Error("Event does not exist");
    }

    const data = eventDoc.data() as IEvent;

    if (data.lease && Timestamp.now() < data.lease.expiresAt) {
      throw new Error("Lease already taken, try later.");
    }

    transaction.update(eventRef, {
      "lease.expiresAt": Timestamp.now().toMillis() + LEASE_TIME,
      "lease.attempts": (data.lease?.attempts || 0) + 1,
    });

    return data;
  });
}
