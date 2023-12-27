import { db } from "../../settings";
import { COLLECTIONS } from "../../shared/enums";
import { Notification } from "../../shared/interfaces";

export const NotificationCollection = db
  .collection(COLLECTIONS.Notification)
  .withConverter<Notification>({
    fromFirestore(
      snapshot: FirebaseFirestore.QueryDocumentSnapshot<Notification>
    ): Notification {
      return snapshot.data();
    },

    toFirestore(object: Notification): FirebaseFirestore.DocumentData {
      return object;
    },
  });
