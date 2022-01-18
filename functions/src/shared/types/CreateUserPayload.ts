import * as yup from 'yup';
import { createUserValidationSchema } from '../schemas/createUserValidationSchema';

export type CreateUserPayload = yup.InferType<typeof createUserValidationSchema>;
