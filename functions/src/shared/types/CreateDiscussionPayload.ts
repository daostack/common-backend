import * as yup from 'yup';
import { createDiscussionDataValidationScheme } from '../schemas/createDiscussion';

export type CreateDiscussionPayload = yup.InferType<typeof createDiscussionDataValidationScheme>;
