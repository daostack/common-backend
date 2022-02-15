import * as yup from 'yup';
import { sendEmailValidationSchema } from '../schemas/sendEmailValidationSchema';

export type SendEmailPayload = yup.InferType<typeof sendEmailValidationSchema>;
