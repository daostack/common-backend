import * as yup from 'yup';
import { URL_REGEX } from '../constants/URL_REGEX';

/**
 * a generic schema for an uploaded legal doc (i.e social id, bank confirmation, invoice, etc.)
 */
export const DocInfoValidationSchema = yup.object({
    //file's name
    name: yup.string().required(),

    //legal doc's type by the PayMe gradation (1-28)
    legalType: yup.number().required(),

    //how much money is charged (per invoice if exists) - if it's an id doc amount won't exist so keep this optional
    amount: yup
      .number()
      .optional()
      .test(
        'amount',
        'You must provide a positive money amount',
        (value) => (value > 0)
      ),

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
