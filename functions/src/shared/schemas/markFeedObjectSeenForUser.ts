import { object, string, InferType } from 'yup';
import { LastSeenEntity } from '../interfaces/commons/CommonFeedObjectUserUnique';

export const markFeedObjectSeenForUser = object({
    feedObjectId: string().uuid().required(),

    feedObjectUserUniqueId: string().uuid().required(),

    commonId: string().uuid().required(),

    lastSeenId: string().uuid().required(),

    userId: string().required(),

    type: string().oneOf(Object.values(LastSeenEntity)).defined().required(),

}).noUnknown(true)

export type MarkFeedObjectSeenForUser = InferType<typeof markFeedObjectSeenForUser>