import * as yup from 'yup';
import { reportContentDataValidationScheme } from '../schemas/reportContent';

export type ReportContentPayload = yup.InferType<typeof reportContentDataValidationScheme>;
