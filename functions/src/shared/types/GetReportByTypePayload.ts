import * as yup from 'yup';
import { getReportByTypeValidationSchema } from '../schemas/getReportByTypeValidationSchema';

export type GetReportByTypePayload = yup.InferType<typeof getReportByTypeValidationSchema>;
