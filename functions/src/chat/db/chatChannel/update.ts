import { Timestamp, UpdateData } from "firebase-admin/firestore";
import { ChatChannelCollection } from "./ChatChannelCollection";
import { ChatChannel } from "../../../shared/interfaces";

export type ChatChannelUpdate = UpdateData<
  Pick<
    ChatChannel,
    | "name"
    | "description"
    | "lastMessage"
    | "participants"
    | "messageCount"
    | "updatedAt"
  >
>;

export const update = async (
  chatChannelUpdate: ChatChannelUpdate,
  chatChannelId: string,
  setUpdatedAt = true
): Promise<ChatChannelUpdate> => {
  if (setUpdatedAt) {
    chatChannelUpdate.updatedAt = Timestamp.now();
  }

  await ChatChannelCollection.doc(chatChannelId).update(chatChannelUpdate);

  return chatChannelUpdate;
};
