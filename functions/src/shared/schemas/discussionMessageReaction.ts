import { object, string } from "yup";

export const createDiscussionMessageReactionScheme = object({
  emoji: string().required(),

  discussionMessageId: string().required(),
});

export const deleteDiscussionMessageReactionScheme = object({
  emoji: string().required(),

  discussionMessageId: string().required(),
});
