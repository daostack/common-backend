import * as yup from 'yup';

export const leaveCommonDataValidationScheme = yup.object({
    commonId: yup
      .string()
      .required(),
    userId: yup
      .string()
      .required(),
 });
