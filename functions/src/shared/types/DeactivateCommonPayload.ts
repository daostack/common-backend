import * as yup from 'yup';
import { deactivateCommonDataValidationScheme } from '../schemas/deactivateCommon';

export type DeactivateCommonPayload = yup.InferType<typeof deactivateCommonDataValidationScheme>;
