import * as yup from 'yup';
import { CLIENT_EMAIL_TYPES } from '../enums/CLIENT_EMAIL_TYPES';
import { EMAIL_REGEX } from '../constants/EMAIL_REGEX';

export const sendEmailValidationSchema = yup.object({
    senderEmail: yup
            .string()
            .test('senderEmail', 'You must provide a valid email address', (value) => {
                return new RegExp(EMAIL_REGEX).test(value);
            })
            .required(),

    senderName: yup
            .string()
            .required(),

    type: yup
            .string()
            .oneOf(Object.values(CLIENT_EMAIL_TYPES))
            .required(),

    text: yup.string().required(),
});
