import * as yup from 'yup';
import { createPayoutLogDataValidationScheme } from '../schemas/createPayoutLog';

export type CreatePayoutLogPayload = yup.InferType<typeof createPayoutLogDataValidationScheme>;
