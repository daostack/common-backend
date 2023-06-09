import { number, string, object } from 'yup';

export const sellerFileValidationSchema = object({
    name: string().required(),

    type: number()
        .required()
        .test(
            'type code',
            'You must provide a valid file\'s type code',
            (value) => (value >= 1 && value <= 28)
        ),

    url: string()
        .url()
        .required(),

    mime_type: string().required(),
});
