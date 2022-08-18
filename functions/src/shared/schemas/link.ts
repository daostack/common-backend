import { string, object } from 'yup';
import { URL_REGEX } from '../constants/URL_REGEX';

export const link = object({
  title: string()
    .max(64),

  value: string()
    .required()
    .test('url', 'You must provide a valid URL', (value) => {
      return new RegExp(URL_REGEX).test(value);
    })
}).noUnknown().strict(true);


export interface Link { title?: string, value: string }