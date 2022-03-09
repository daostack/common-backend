import * as yup from 'yup';
import { createDiscussionDataValidationScheme } from '../schemas/createDiscussionDataValidationScheme';

export type CreateDiscussionPayload = yup.InferType<typeof createDiscussionDataValidationScheme>;
