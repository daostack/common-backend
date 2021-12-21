import * as yup from 'yup';

import { billingDetailsUpdateValidationSchema } from '../../../schemas/billingDetailsUpdateValidationSchema';

export type IBillingDetailsUpdate = yup.InferType<typeof billingDetailsUpdateValidationSchema>;