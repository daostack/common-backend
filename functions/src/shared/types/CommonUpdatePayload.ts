import * as yup from 'yup';
import { commonUpdateDataValidationScheme } from '../schemas/commonUpdate';

export type CommonUpdatePayload = yup.InferType<typeof commonUpdateDataValidationScheme>;
