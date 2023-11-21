import { DocumentReference, Timestamp } from "firebase-admin/firestore";
import { IEvent } from "../../shared/interfaces";
import { db } from "../../settings";

const LEASE_TIME = 1000 * 60 * 1; // 1 minutes

export async function processEventWithLease(eventRef: DocumentReference) {
  return db.runTransaction(async (transaction) => {
    const eventDoc = await transaction.get(eventRef);

    if (!eventDoc.exists) {
      throw new Error("Event does not exist");
    }

    const data = eventDoc.data() as IEvent;
    let leaseExpiresAt = data.lease?.expiresAt;
    if (typeof leaseExpiresAt === "number") {
      leaseExpiresAt = Timestamp.fromMillis(leaseExpiresAt);
    }
    if (leaseExpiresAt && Timestamp.now() < leaseExpiresAt) {
      throw new Error("Lease already taken, try later.");
    } else if (data.lease?.status === "success") {
      throw new Error("Lease already completed");
    }

    transaction.update(eventRef, {
      "lease.expiresAt": Timestamp.fromDate(new Date(Date.now() + LEASE_TIME)),
      "lease.attempts": (data.lease?.attempts || 0) + 1,
    });

    return data;
  });
}

export async function completeEventLease(
  eventRef: DocumentReference,
  status: "success" | "error"
) {
  return db.runTransaction(async (transaction) => {
    const eventDoc = await transaction.get(eventRef);

    if (!eventDoc.exists) {
      throw new Error("Event does not exist");
    }

    const data = eventDoc.data() as IEvent;

    if (!data.lease) {
      throw new Error("Event does not have a lease");
    }

    transaction.update(eventRef, {
      "lease.status": status,
    });
  });
}
