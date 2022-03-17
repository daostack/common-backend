import * as yup from 'yup';
import { URL_REGEX } from '../constants/URL_REGEX';

export const sellerFileValidationSchema = yup.object({
    name: yup.string().required(),

    type: yup
        .number()
        .required()
        .test(
            'type code',
            'You must provide a valid file\'s type code',
            (value) => (value >= 1 && value <= 28)
        ),

    url: yup
        .string()
        .required()
        .test(
            'url',
            'You must provide a valid URL',
            (value) => new RegExp(URL_REGEX).test(value)
        ),

    mime_type: yup.string().required(),
});
