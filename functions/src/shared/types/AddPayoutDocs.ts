import * as yup from 'yup';
import { addPayoutDocsInfoValidationSchema } from '../schemas/addPayoutDocsInfo';

export type AddPayoutDocs = yup.InferType<typeof addPayoutDocsInfoValidationSchema>;
