import * as yup from 'yup';
import { savePayoutLegalDocsInfoValidationSchema } from '../schemas/savePayoutLegalDocsInfoValidationSchema';

export type SavePayoutLegalDocsInfoPayload = yup.InferType<typeof savePayoutLegalDocsInfoValidationSchema>;
