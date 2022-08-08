import { array, string, number, object } from 'yup';

export const addFounderToCommonMembers = object({
    circles: array().of(number().min(0).max(31)).min(1).max(32).required(),

    commonId: string().required()
});
