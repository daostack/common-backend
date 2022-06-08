import * as yup from 'yup';
import { URL_REGEX } from '../constants/URL_REGEX';

export const createUserValidationSchema = yup.object({
    photoURL: yup.string()
        .test('photoURL', 'You must provide a valid URL', (value) => {
            return new RegExp(URL_REGEX).test(value);
        })
        .required(),

    firstName: yup.string().required().matches(/^[aA-zZ\s]+$/, "Only alphabets are allowed for this field "),

    lastName: yup.string().required().matches(/^[aA-zZ\s]+$/, "Only alphabets are allowed for this field "),

    displayName: yup.string().optional(),

    phoneNumber: yup.string().optional(),

    intro: yup.string().optional(),

    provider: yup.string().optional(),
});
