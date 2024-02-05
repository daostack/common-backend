import { db } from "../../../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../../shared/enums";
import { DiscussionMessageReaction } from "../../../shared/interfaces";

export const DiscussionMessageReactionCollection = (messageId: string) =>
  db
    .collection(COLLECTIONS.DiscussionMessage)
    .doc(messageId)
    .collection(SUBCOLLECTIONS.Reaction)
    .withConverter<DiscussionMessageReaction>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<DiscussionMessageReaction>
      ): DiscussionMessageReaction {
        return snapshot.data();
      },

      toFirestore(object): FirebaseFirestore.DocumentData {
        return object;
      },
    });
