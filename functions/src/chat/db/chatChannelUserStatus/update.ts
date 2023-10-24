import { Timestamp, UpdateData } from "firebase-admin/firestore";
import { isNil } from "lodash";
import { ChatChannelUserStatus } from "../../../shared/interfaces";
import { db } from "../../../settings";
import { SUBCOLLECTIONS } from "../../../shared/enums";

export type ChatChannelUpdate = UpdateData<
  Pick<
    ChatChannelUserStatus,
    | "seen"
    | "seenOnce"
    | "seenAt"
    | "updatedAt"
    | "notSeenCount"
    | "lastSeenChatMessageId"
  >
>;

export const update = async (
  chatChannelUpdate: ChatChannelUpdate,
  chatChannelId: string,
  userId: string,
  setUpdatedAt = true
) => {
  if (isNil(chatChannelId)) return undefined;

  const updatingChatChannelUserStatusEntity = {
    ...chatChannelUpdate,
  };

  if (setUpdatedAt)
    (updatingChatChannelUserStatusEntity.updatedAt = Timestamp.now()),
      (
        await db
          .collectionGroup(SUBCOLLECTIONS.ChatChannelUserUnique)
          .where("chatChannelId", "==", chatChannelId)
          .where("userId", "==", userId)
          .get()
      ).docs[0]?.ref.set(updatingChatChannelUserStatusEntity, { merge: true });

  return updatingChatChannelUserStatusEntity;
};
