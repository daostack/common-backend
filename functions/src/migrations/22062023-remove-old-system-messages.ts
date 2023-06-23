import { FieldValue } from "firebase-admin/firestore";
import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import {
  DiscussionMessage,
  DiscussionMessageOwnerType,
} from "../shared/interfaces";

const migration = async () => {
  const batches: FirebaseFirestore.WriteBatch[] = [];

  const messages = (
    await db.collection(COLLECTIONS.DiscussionMessage).get()
  ).docs.map((doc) => doc.data() as DiscussionMessage);

  await Promise.all(
    messages.map(async (message) => {
      const batch = db.batch();
      batches.push(batch);
      const messageId = message.id;
      if (
        message.ownerType === DiscussionMessageOwnerType.System &&
        !message.systemMessageType
      ) {
        console.log("Deleting message", messageId);
        batch.delete(
          db.collection(COLLECTIONS.DiscussionMessage).doc(messageId)
        );
        return;
      }

      if ((message as any)["isSystemMessage"]) {
        console.log("Removing isSystemMessage", messageId);
        batch.update(
          db.collection(COLLECTIONS.DiscussionMessage).doc(messageId),
          {
            isSystemMessage: FieldValue.delete(),
          }
        );
      }

    })
  );

  await Promise.all(batches.map((batch) => batch.commit()));
};

(async () => await migration())();
