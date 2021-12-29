import * as yup from 'yup';
import { saveLegalDocsInfoValidationSchema } from '../schemas/saveLegalDocsInfoValidationSchema';

export type SaveLegalDocsInfoPayload = yup.InferType<typeof saveLegalDocsInfoValidationSchema>;
