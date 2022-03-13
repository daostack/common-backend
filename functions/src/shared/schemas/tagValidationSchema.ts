import * as yup from 'yup';

export const tagValidationSchema = yup.object({
    value: yup.string().optional()
});
