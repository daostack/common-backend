import * as yup from 'yup';
import { updateDiscussionMessageDataValidationScheme } from '../schemas/updateDiscussionMessage';

export type UpdateDiscussionMessagePayload = yup.InferType<typeof updateDiscussionMessageDataValidationScheme>;

