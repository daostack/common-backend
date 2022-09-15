import { ArgumentError, NotFoundError } from '../../util/errors';
import { EventsCollection } from './EventsCollection';
import { Nullable } from '../../shared/types/Nullable';
import { IEvent } from '../../shared/interfaces/events/IEvent';

/**
 * Gets event by id
 *
 * @param eventId - The ID of the event, that you want to find
 *
 * @throws { ArgumentError } - If the eventId param is with falsy value
 * @throws { NotFoundError } - If the event is not found
 *
 * @returns - The found event
 */
export const getEvent = async (eventId: string): Promise<IEvent> => {
  if (!eventId) {
    throw new ArgumentError('eventId', eventId);
  }

  const event = (await EventsCollection
    .doc(eventId)
    .get()).data() as Nullable<IEvent>;

  if (!event) {
    throw new NotFoundError(eventId, 'event');
  }

  return event;
};
