import { string, object } from 'yup';
import { CLIENT_EMAIL_TYPES } from '../enums';

export const sendEmailValidationSchema = object({
        senderEmail: string()
                .email()
                .required(),

        senderName: string()
                .required(),

        type: string()
                .oneOf(Object.values(CLIENT_EMAIL_TYPES))
                .required(),

        text: string().required(),
});
