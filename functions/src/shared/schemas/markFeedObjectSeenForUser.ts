import { object, string, InferType } from 'yup';
import { LastSeenEntity } from '../interfaces/commons/CommonFeedObjectUserUnique';

export const markFeedObjectSeenForUser = object({
    feedObjectId: string().uuid().required(),

    commonId: string().uuid().required(),

    lastSeenId: string().uuid(),

    userId: string().required(),

    type: string().oneOf(Object.values(LastSeenEntity)),

}).noUnknown(true)

export type MarkFeedObjectSeenForUser = InferType<typeof markFeedObjectSeenForUser>