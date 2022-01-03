import * as yup from 'yup';
import { bankAccountDetailsUpdateValidationSchema } from '../../../schemas/bankAccountDetailsUpdateValidationSchema';

export type IBankAccountDetailsUpdate = yup.InferType<typeof bankAccountDetailsUpdateValidationSchema>;
