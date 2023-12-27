import { COLLECTIONS, SUBCOLLECTIONS } from "../../../shared/enums";
import { ChatChannelUserStatus } from "../../../shared/interfaces";
import { db } from "../../../settings";

export const ChatChannelsUserStatusSubcollection = (chatChannelId: string) =>
  db
    .collection(COLLECTIONS.ChatChannel)
    .doc(chatChannelId)
    .collection(SUBCOLLECTIONS.ChatChannelUserUnique)
    .withConverter<ChatChannelUserStatus>({
      fromFirestore(
        snapshot: FirebaseFirestore.QueryDocumentSnapshot<ChatChannelUserStatus>
      ): ChatChannelUserStatus {
        return snapshot.data();
      },

      toFirestore(object): FirebaseFirestore.DocumentData {
        return object;
      },
    });
