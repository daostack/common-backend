import * as yup from 'yup';
import { updateDiscussionMessageDataValidationScheme } from '../schemas/updateDiscussionMessageDataValidationScheme';

export type UpdateDiscussionMessagePayload = yup.InferType<typeof updateDiscussionMessageDataValidationScheme>;
