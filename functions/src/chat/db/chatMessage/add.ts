import { Timestamp } from "firebase-admin/firestore";
import { ChatMessage } from "../../../shared/interfaces";
import { ChatMessagesSubcollection } from "./ChatMessagesSubcollection";
import { isNil } from "lodash";
import { CommonError } from "../../../util/errors";

export const add = async (
  chatMessage: Omit<ChatMessage, "createdAt" | "updatedAt">
) => {
  if (isNil(chatMessage?.chatChannelId))
    throw new CommonError("chatChannelId is required", chatMessage);

  const id = chatMessage.id;

  const chatMessageDoc: ChatMessage = {
    ...chatMessage,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id,
  };

  await ChatMessagesSubcollection(chatMessage.chatChannelId)
    .doc(id)
    .set(chatMessageDoc);

  return chatMessageDoc;
};
