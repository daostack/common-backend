import * as yup from 'yup';
import { EMAIL_REGEX } from '../constants/EMAIL_REGEX';

export const sendEmailValidationSchema = yup.object({
    to: yup.string()
            .test('to', 'You must provide a valid email address', (value) => {
                return new RegExp(EMAIL_REGEX).test(value);
            })
            .required(),

    subject: yup.string().required(),

    text: yup.string().required(),
});
