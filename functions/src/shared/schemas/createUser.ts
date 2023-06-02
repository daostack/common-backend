import { string, InferType, object } from 'yup';

export const createUserValidationSchema = object({
    uid: string().required(),

    email: string().default(''),

    photoURL: string()
        .url()
        .required(),

    firstName: string().required(),

    lastName: string().required(),

    displayName: string(),

    country: string().default(''),

    phoneNumber: string(),

    intro: string().default(''),

    provider: string(),
});

export type CreateUser = InferType<typeof createUserValidationSchema>