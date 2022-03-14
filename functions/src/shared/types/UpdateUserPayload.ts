import * as yup from 'yup';
import { updateUserValidationSchema } from '../schemas/updateUser';

export type UpdateUserPayload = yup.InferType<typeof updateUserValidationSchema>;
