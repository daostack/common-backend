import * as yup from 'yup';
import { URL_REGEX } from '../constants/URL_REGEX';

export const payoutLegalDocInfoValidationSchema = yup.object({
    name: yup.string().required(),

    type: yup.string().required(),

    amount: yup.number().required(),

    downloadURL: yup.string()
      .required()
      .test('url', 'You must provide a valid URL', (value) => {
        return new RegExp(URL_REGEX).test(value);
      }),
});
