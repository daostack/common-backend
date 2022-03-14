import * as yup from 'yup';
import { updateCommonDataValidationScheme } from '../schemas/updateCommon';

export type UpdateCommonPayload = yup.InferType<typeof updateCommonDataValidationScheme>;
