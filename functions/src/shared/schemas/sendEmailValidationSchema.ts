import * as yup from 'yup';
import { WHITELISTED_EMAILS } from '../enums/WHITELISTED_EMAILS';
import { CLIENT_EMAIL_TYPES } from '../enums/CLIENT_EMAIL_TYPES';

export const sendEmailValidationSchema = yup.object({
    receiver: yup
            .string()
            .test('receiver', 'The email is not included into an app whitelist', (value) => {
                return Object.keys(WHITELISTED_EMAILS).includes(value);
            })
            .required(),

    type: yup
            .string()
            .oneOf(Object.values(CLIENT_EMAIL_TYPES))
            .required(),

    text: yup.string().required(),
});
