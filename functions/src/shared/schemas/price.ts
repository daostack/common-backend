import { object, string, number, InferType } from 'yup';
import { CURRENCIES } from '../enums/CURRENCIES';

export const price = object({
    amount: number().min(0).required(),

    currency: string().oneOf(Object.values(CURRENCIES)).defined().required()
}).noUnknown(true)

export type Price = InferType<typeof price>