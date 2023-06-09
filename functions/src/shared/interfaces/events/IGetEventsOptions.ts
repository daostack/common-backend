import { EVENT_TYPES } from '../../enums';

export interface IGetEventsOptions {
    userId?: string;
    objectId?: string;

    /**
     * Get the last {number} of elements sorted
     * by createdAt date
     */
    last?: number;

    /**
     * Get the first {number} of elements sorted
     * by createdAt date
     */
    first?: number;

    /**
     * If sorting skip {number} elements
     */
    after?: number;

    type?: EVENT_TYPES;
}
