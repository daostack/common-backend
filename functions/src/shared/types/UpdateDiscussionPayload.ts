import * as yup from 'yup';
import { updateDiscussionDataValidationSchema } from '../schemas/updateDiscussion';

export type UpdateDiscussionPayload = yup.InferType<typeof updateDiscussionDataValidationSchema>;
