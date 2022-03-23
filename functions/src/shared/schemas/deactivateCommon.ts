import * as yup from 'yup';

export const deactivateCommonDataValidationScheme = yup.object({
    commonId: yup
      .string()
      .required(),
    userId: yup
      .string()
      .required(),
 });
