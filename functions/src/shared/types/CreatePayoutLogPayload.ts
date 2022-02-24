import * as yup from 'yup';
import { createPayoutLogDataValidationScheme } from '../schemas/createPayoutLogDataValidationScheme';

export type CreatePayoutLogPayload = yup.InferType<typeof createPayoutLogDataValidationScheme>;
