import * as yup from 'yup';
import { URL_REGEX } from '../constants/URL_REGEX';

export const linkValidationSchema = yup.object({
    title: yup.string()
      .max(64),
  
    value: yup.string()
      .required()
      .test('url', 'You must provide a valid URL', (value) => {
        return new RegExp(URL_REGEX).test(value);
      })
});
