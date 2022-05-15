import { array, string, object } from 'yup';

export const addFounderToCommonMembers = object({
    circles: array().of(string().uuid()).min(1).required(),

    commonId: string().required()
});
