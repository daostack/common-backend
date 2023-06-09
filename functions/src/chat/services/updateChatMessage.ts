import { isUndefined, omitBy } from "lodash";
import { UpdateChatMessageValidated } from "../controllers/updateChatMessage";
import { chatMessageDb } from "../db/chatMessage";

export const updateChatMessage = async (
  updateChatMessageData: UpdateChatMessageValidated,
  chatMessageId: string
) => {
  const definedUpdate = omitBy(updateChatMessageData, isUndefined);

  return await chatMessageDb.update(definedUpdate, chatMessageId, true);
};
