import * as yup from 'yup';
import { CONTRIBUTION } from '../enums/CONTRIBUTION';

export const immediateContributionValidationSchema = yup.object({
    amount: yup.number().required().min(500),

    commonId: yup.string().required(),

    saveCard: yup.boolean(),

    contributionType: yup
        .string()
        .oneOf(Object.values(CONTRIBUTION))
        .required(),

    userId: yup.string().required(),

    paymentId: yup.string().when('saveCard', (saveCard: boolean) => {
        saveCard === true
    }).required()
});
