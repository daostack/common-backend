import * as yup from 'yup';
import { createCommonDataValidationScheme } from '../schemas/createCommon';

export type CreateCommonPayload = yup.InferType<typeof createCommonDataValidationScheme>;
