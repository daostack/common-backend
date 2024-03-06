import { object, string } from "yup";

export const createChatMessageReactionScheme = object({
  emoji: string().required(),
  chatChannelId: string().required(),
  chatMessageId: string().required(),
});

export const deleteChatMessageReactionScheme = object({
  chatChannelId: string().required(),
  chatMessageId: string().required(),
});
