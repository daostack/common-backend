import { sendChatMessage } from "./sendChatMessage";
import { updateChatMessage } from "./updateChatMessage";
import { createChatChannel } from "./createChatChannel";
import { updateChatChannel } from "./updateChatChannel";
import { getChatChannelMessages } from "./getChatChannelMessages";
import { markChatMessageSeen } from "./markChatMessageSeen";
import { deleteChatMessage } from "./deleteChatMessage";
import { markChatChannelSeen } from "./markChatChannelSeen";
import { markChatChannelUnseen } from "./markChatChannelUnseen";

export const chatService = {
  sendChatMessage,
  updateChatMessage,
  createChatChannel,
  updateChatChannel,
  getChatChannelMessages,
  markChatMessageSeen,
  deleteChatMessage,
  markChatChannelSeen,
  markChatChannelUnseen,
};
