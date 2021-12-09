import * as yup from 'yup';

export const commonRuleValidationSchema = yup.object({
    title: yup
      .string()
      .required(),
  
    value: yup
      .string()
      .max(512)
});
