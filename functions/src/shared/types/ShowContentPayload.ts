import * as yup from 'yup';
import { showContentDataValidationScheme } from '../schemas/showContent';

export type ShowContentPayload = yup.InferType<typeof showContentDataValidationScheme>;
