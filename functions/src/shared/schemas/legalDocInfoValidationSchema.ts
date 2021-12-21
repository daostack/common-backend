import * as yup from 'yup';
import { URL_REGEX } from '../constants/URL_REGEX';

export const legalDocInfoValidationSchema = yup.object({
    //file's name
    name: yup.string().required(),

    //legal doc's type by the PayMe gradation (1-28)
    legalType: yup.number().required(),

    //how much money is charging
    amount: yup.number().optional(),

    //file's format
    mimeType: yup.string().required(),

    //signed link for downloading from the Firebase Cloud Storage
    downloadURL: yup
      .string()
      .required()
      .test('url', 'You must provide a valid URL', (value) => {
        return new RegExp(URL_REGEX).test(value);
      }),
});
