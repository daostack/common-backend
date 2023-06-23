import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { FieldValue } from "firebase-admin/firestore";
import { DiscussionMessage, DiscussionMessageOwnerType } from "../shared/interfaces";

/**
 * Adds a nullable vote for members who didn't case a vote to finalized proposals
 */
const migration = async () => {
  const addOwnerTypeToMessages = async () => {
    const batches: FirebaseFirestore.WriteBatch[] = [];

    const messages = (
      await db.collection(COLLECTIONS.DiscussionMessage).get()
    ).docs.map((doc) => doc.data()) as DiscussionMessage[];

    await Promise.all(
      messages.map(async (message) => {
        const batch = db.batch();

        // @ts-expect-error ownerId was previously added to all messages
        if (message.ownerId === "system") {
          batch.update(
            db.collection(COLLECTIONS.DiscussionMessage).doc(message.id),
            {
              ownerType: DiscussionMessageOwnerType.System,
              ownerId: FieldValue.delete(),
            }
          );
        } else {
          batch.update(
            db.collection(COLLECTIONS.DiscussionMessage).doc(message.id),
            { ownerType: DiscussionMessageOwnerType.User }
          );
        }

        batches.push(batch);
      })
    );

    return batches;
  };

  return await Promise.all(
    [...(await addOwnerTypeToMessages())].map((batch) => batch.commit())
  );
};

(async () => await migration())();
