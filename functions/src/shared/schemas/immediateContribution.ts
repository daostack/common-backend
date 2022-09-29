import { string, boolean, InferType, object, number } from 'yup';
import { CONTRIBUTION } from '../enums/CONTRIBUTION';
import { price } from './price';

export const immediateContributionValidationSchema = object({
    price: price.shape({ amount: number().min(500).required() }).required(),

    commonId: string().required(),

    saveCard: boolean().optional(),

    contributionType: string().oneOf(Object.values(CONTRIBUTION)).defined().required(),

    userId: string().required(),
});

export type ImmediateContributionPayload = InferType<typeof immediateContributionValidationSchema>;
