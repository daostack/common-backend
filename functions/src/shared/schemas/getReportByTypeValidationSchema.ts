import * as yup from 'yup';
import { REPORTS } from '../enums/REPORTS';

export const getReportByTypeValidationSchema = yup.object({
    type: yup
            .string()
            .oneOf(Object.values(REPORTS))
            .required(),

    filters: yup.object().optional(),
});
