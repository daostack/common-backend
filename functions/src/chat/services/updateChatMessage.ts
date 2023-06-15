import { isUndefined, omitBy } from "lodash";
import { UpdateChatMessageValidated } from "../controllers/updateChatMessage";
import { chatMessageDb } from "../db/chatMessage";
import { Timestamp } from "firebase-admin/firestore";
import { ChatMessageUpdate } from "../db/chatMessage/update";

export const updateChatMessage = async (
  updateChatMessageData: UpdateChatMessageValidated,
  chatMessageId: string
) => {
  const definedUpdate = omitBy(
    updateChatMessageData,
    isUndefined
  ) as ChatMessageUpdate;

  if (
    updateChatMessageData.text ||
    updateChatMessageData.mentions ||
    updateChatMessageData.images ||
    updateChatMessageData.files
  ) {
    definedUpdate.editedAt = Timestamp.now();
  }

  return await chatMessageDb.update(definedUpdate, chatMessageId, true);
};
