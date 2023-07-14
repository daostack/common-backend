import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS, env } from "../shared/configs";
import { commonApp, commonRouter } from "../util";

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
} from "./controllers";
import { onChatChannelUpdated } from "./triggers/onChatChannelUpdated";

const chatRouter = commonRouter();

chatRouter.get("/users", getDmUsers);

chatRouter.post("/channel", createChatChannel);

chatRouter.patch("/channel/:channelId", updateChatChannel);

chatRouter.get("/channel/:channelId", getChatChannel);

chatRouter.post("/:channelId/message", sendChatMessage);

chatRouter.patch("/message/:messageId", updateChatMessage);

chatRouter.get("/channel/:channelId/messages", getChatChannelMessages);

chatRouter.post("/message/:messageId/seen", markChatMessageSeen);

chatRouter.post("/channel/:channelId/seen", markChatChannelSeen);

chatRouter.delete("/message/:messageId", deleteChatMessage);

export const chatApp = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(commonApp(chatRouter));

export const chatTriggers = {
  onChatChannelUpdated,
};
