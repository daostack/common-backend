import * as yup from 'yup';
import { fundCommonDataValidationSchema } from '../schemas/fundCommonDataValidationSchema';

export type FundCommonPayload = yup.InferType<typeof fundCommonDataValidationSchema>;
