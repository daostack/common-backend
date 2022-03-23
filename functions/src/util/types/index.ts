import { IEvent } from '../../shared/interfaces/events/IEvent';
import { EventContext } from 'firebase-functions/lib/cloud-functions';

export type Promisable<T> = T | Promise<T>;

/**
 * This is just generic trigger function
 *
 * @param eventObj - The object containing the event details
 * @param context - Context about the currently executing trigger
 */
export type IEventTrigger = (eventObj: IEvent, context: EventContext) => void | Promise<void>;
