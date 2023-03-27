import { InferType, object, string } from 'yup';

export const leaveCommonDataValidationScheme = object({
    commonId: string()
      .required(),
    userId: string()
      .required(),
 });

 export type LeaveCommon = InferType<typeof leaveCommonDataValidationScheme>

