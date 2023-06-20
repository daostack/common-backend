import { ChatMessagesSubcollection } from "./ChatMessagesSubcollection";
import { isNil } from "lodash";
import { CommonError } from "../../../util/errors";

export const deleteChatMessage = async (
  chatMessageId: string,
  chatChannelId: string
) => {
  if (isNil(chatMessageId))
    throw new CommonError("chatMessageId is required", chatMessageId);

  await ChatMessagesSubcollection(chatChannelId).doc(chatMessageId).delete();

  return chatMessageId;
};
