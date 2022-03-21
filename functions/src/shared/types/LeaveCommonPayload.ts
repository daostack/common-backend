import * as yup from 'yup';
import { leaveCommonDataValidationScheme } from '../schemas/leaveCommon'
export type LeaveCommonPayload = yup.InferType<typeof leaveCommonDataValidationScheme>;
