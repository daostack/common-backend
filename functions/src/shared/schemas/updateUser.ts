import * as yup from 'yup';

import { URL_REGEX } from '../constants/URL_REGEX';
import { EMAIL_REGEX } from '../constants/EMAIL_REGEX';

export const updateUserValidationSchema = yup.object({
    userId: yup
      .string()
      .required(),

    changes: yup.object({
        email: yup.string()
            .test('email', 'You must provide a valid email address', (value) => {
                return new RegExp(EMAIL_REGEX).test(value);
            })
            .optional(),

        photoURL: yup.string()
            .test('photoURL', 'You must provide a valid URL', (value) => {
                return new RegExp(URL_REGEX).test(value);
            })
            .optional(),

        firstName: yup.string().optional(),

        lastName: yup.string().optional(),

        displayName: yup.string().optional(),
    }),
});
