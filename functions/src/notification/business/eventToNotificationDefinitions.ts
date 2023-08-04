import { NotificationDefinition } from "../../shared/interfaces";
import { EVENT_TYPES } from "../../shared/enums";
import { discussionMessageCreated } from "../notificationDefinitions/discussionMessageCreated";
import { chatMessageCreated } from "../notificationDefinitions/chatMessageCreated";

export const eventToNotificationDefinitions: Partial<
  Record<EVENT_TYPES, NotificationDefinition>
> = {
  [EVENT_TYPES.MESSAGE_CREATED]: discussionMessageCreated,
  [EVENT_TYPES.CHAT_MESSAGE_CREATED]: chatMessageCreated,
};
