import * as yup from 'yup';
import { payoutLegalDocInfoValidationSchema } from '../schemas/payoutLegalDocInfoValidationSchema';

export interface IPayoutLegalDocInfo extends yup.InferType<typeof payoutLegalDocInfoValidationSchema> {};
