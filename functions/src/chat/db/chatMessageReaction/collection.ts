import { db } from "../../../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../../shared/enums";
import { ChatMessageReaction } from "../../../shared/interfaces";

export const ChatMessageReactionCollection = ({
  channelId,
  messageId,
}: {
  channelId: string;
  messageId: string;
}) =>
  db
    .collection(COLLECTIONS.ChatChannel)
    .doc(channelId)
    .collection(SUBCOLLECTIONS.ChatMessages)
    .doc(messageId)
    .collection(SUBCOLLECTIONS.Reaction)
    .withConverter<ChatMessageReaction>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<ChatMessageReaction>
      ): ChatMessageReaction {
        return snapshot.data();
      },

      toFirestore(object): FirebaseFirestore.DocumentData {
        return object;
      },
    });
