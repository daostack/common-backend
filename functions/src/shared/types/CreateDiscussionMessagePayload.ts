import * as yup from 'yup';
import { createDiscussionMessageDataValidationScheme } from '../schemas/createDiscussionMessage';

export type CreateDiscussionMessagePayload = yup.InferType<typeof createDiscussionMessageDataValidationScheme>;
