import { string, InferType, object, boolean } from 'yup';

export const createUserValidationSchema = object({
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

    test: boolean(),

    country: string().default(''),
});

export type CreateUser = InferType<typeof createUserValidationSchema>