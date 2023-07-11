import { NotificationDefinition } from "../../shared/interfaces";
import { EVENT_TYPES } from "../../shared/enums";
import { discussionMessageCreated } from "../notificationDefinitions/discussionMessageCreated";

export const eventToNotificationDefnitions: Partial<
  Record<EVENT_TYPES, NotificationDefinition>
> = {
  [EVENT_TYPES.MESSAGE_CREATED]: discussionMessageCreated,
};
