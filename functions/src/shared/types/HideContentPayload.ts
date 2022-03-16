import * as yup from 'yup';
import { hideContentDataValidationScheme } from '../schemas/hideContent';

export type HideContentPayload = yup.InferType<typeof hideContentDataValidationScheme>;
