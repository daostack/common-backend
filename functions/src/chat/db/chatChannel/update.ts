import { Timestamp } from "firebase-admin/firestore";
import { ChatChannelCollection } from "./ChatChannelCollection";
import { ChatChannel, BaseEntity } from "../../../shared/interfaces";

export type ChatChannelUpdate = Partial<
  Pick<
    Omit<ChatChannel, keyof BaseEntity>,
    "name" | "description" | "lastMessage" | "participants" | "messageCount"
  >
>;

export const update = async (
  chatChannelUpdate: { updatedAt?: Timestamp } & ChatChannelUpdate,
  chatChannelId: string,
  setUpdatedAt = true
): Promise<ChatChannelUpdate> => {
  if (setUpdatedAt) {
    chatChannelUpdate.updatedAt = Timestamp.now();
  }

  await ChatChannelCollection.doc(chatChannelId).set(chatChannelUpdate, {
    merge: true,
  });

  return chatChannelUpdate;
};
