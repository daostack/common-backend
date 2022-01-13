import * as yup from 'yup';
import { URL_REGEX } from '../constants/URL_REGEX';
import { EMAIL_REGEX } from '../constants/EMAIL_REGEX';

export const createUserValidationSchema = yup.object({  
    email: yup.string()
        .test('email', 'You must provide a valid email address', (value) => {
            return new RegExp(EMAIL_REGEX).test(value);
        })
        .required(),

    photoURL: yup.string()
        .test('photoURL', 'You must provide a valid URL', (value) => {
            return new RegExp(URL_REGEX).test(value);
        })
        .required(),

    firstName: yup.string().required(),

    lastName: yup.string().required(),

    displayName: yup.string().optional(),
});
