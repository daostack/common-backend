import { isUndefined, omitBy } from "lodash";
import { UpdateChatChannelValidated } from "../controllers/updateChatChannel";
import { chatChannelDb } from "../db/chatChannel";

export const updateChatChannel = async (
  updateChatData: UpdateChatChannelValidated,
  chatChannelId: string
) => {
  const definedUpdate = omitBy(updateChatData, isUndefined);

  return await chatChannelDb.update(definedUpdate, chatChannelId, true);
};
