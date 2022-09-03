import { string, InferType, object } from 'yup';

export const createUserValidationSchema = object({
    photoURL: string()
        .url()
        .required(),

    firstName: string().required(),

    lastName: string().required(),

    displayName: string(),

    phoneNumber: string(),

    intro: string().default(''),

    provider: string(),
}).strict(true);

export type CreateUser = InferType<typeof createUserValidationSchema>