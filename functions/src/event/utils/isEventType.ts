import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";

export const isEventType = <T extends EVENT_TYPES>(
  event: IEvent,
  type: T
): event is IEvent & { type: T } => {
  return event.type === type;
};
