import * as yup from 'yup';
import { CONTRIBUTION } from '../enums/CONTRIBUTION';

export const immediateContributionValidationSchema = yup.object({
    amount: yup.number().required().min(500),

    commonId: yup.string().required(),

    saveCard: yup.boolean().optional(),

    contributionType: yup
        .string()
        .oneOf(Object.values(CONTRIBUTION))
        .required(),

    userId: yup.string().required(),
});
