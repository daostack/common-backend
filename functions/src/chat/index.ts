import { authenticate, commonRouter } from "../util";

import {
  sendChatMessage,
  updateChatMessage,
  createChatChannel,
  updateChatChannel,
  getChatChannel,
  getChatChannelMessages,
  markChatMessageSeen,
  getDmUsers,
  deleteChatMessage,
  markChatChannelSeen,
  markChatChannelUnseen,
  createChatMessageReaction,
  deleteChatMessageReaction,
} from "./controllers";
import { onChatChannelUpdated } from "./triggers/onChatChannelUpdated";
import { onChatChannelUserStatusUpdated } from "./triggers/onChatChannelUserStatusUpdated";
import { ExpressAppConfig } from "../shared/interfaces";

const chatRouter = commonRouter();

// Authenticated routes
chatRouter.use(authenticate);

chatRouter.get("/users", getDmUsers);

chatRouter.post("/channel", createChatChannel);

chatRouter.patch("/channel/:channelId", updateChatChannel);

chatRouter.get("/channel/:channelId", getChatChannel);

chatRouter.post("/:channelId/message", sendChatMessage);

chatRouter.patch("/message/:messageId", updateChatMessage);

chatRouter.post("/create-message-reaction", createChatMessageReaction);

chatRouter.post("/delete-message-reaction", deleteChatMessageReaction);

chatRouter.get("/channel/:channelId/messages", getChatChannelMessages);

chatRouter.post("/message/:messageId/seen", markChatMessageSeen);

chatRouter.post("/channel/:channelId/seen", markChatChannelSeen);

chatRouter.post("/channel/:channelId/unseen", markChatChannelUnseen);

chatRouter.delete("/message/:messageId", deleteChatMessage);

export const chatAppConfig: ExpressAppConfig = {
  router: chatRouter,
};

export const chatTriggers = {
  onChatChannelUpdated,
  onChatChannelUserStatusUpdated,
};
