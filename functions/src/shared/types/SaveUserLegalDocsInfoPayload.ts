import * as yup from 'yup';
import { saveUserLegalDocsInfoValidationSchema } from '../schemas/saveUserLegalDocsInfoValidationSchema';

export type SaveUserLegalDocsInfoPayload = yup.InferType<typeof saveUserLegalDocsInfoValidationSchema>;
