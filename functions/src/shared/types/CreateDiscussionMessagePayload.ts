import * as yup from 'yup';
import { createDiscussionMessageDataValidationScheme } from '../schemas/createDiscussionMessageDataValidationScheme';

export type CreateDiscussionMessagePayload = yup.InferType<typeof createDiscussionMessageDataValidationScheme>;
