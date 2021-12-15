import * as yup from 'yup';
import { legalDocInfoValidationSchema } from '../../schemas/legalDocInfoValidationSchema';

export interface ILegalDocInfo extends yup.InferType<typeof legalDocInfoValidationSchema> {};
