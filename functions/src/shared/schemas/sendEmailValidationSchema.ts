import * as yup from 'yup';
import { EMAIL_REGEX } from '../constants/EMAIL_REGEX';
import { CLIENT_EMAIL_TYPES } from '../enums/CLIENT_EMAIL_TYPES';

export const sendEmailValidationSchema = yup.object({
    receiver: yup
            .string()
            .test('receiver', 'You must provide a valid email address', (value) => {
                return new RegExp(EMAIL_REGEX).test(value);
            })
            .required(),

    type: yup
            .string()
            .oneOf(Object.values(CLIENT_EMAIL_TYPES))
            .required(),

    text: yup.string().required(),
});
