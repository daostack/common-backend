import * as yup from 'yup';
import { createRequestToJoinValidationSchema } from '../schemas/createRequestToJoin';

export type CreateRequestToJoinPayload = yup.InferType<typeof createRequestToJoinValidationSchema>;
