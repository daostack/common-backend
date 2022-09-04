import { object, string } from 'yup';


export const updateUserValidationSchema = object({
    userId: string()
        .required(),

    changes: object({
        email: string()
            .email()
            .optional(),

        photoURL: string()
            .url()
            .optional(),

        firstName: string().optional(),

        lastName: string().optional(),

        displayName: string().optional(),
    }),
});
