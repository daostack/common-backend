import * as yup from 'yup';

import { linkValidationSchema } from './link';
import { URL_REGEX } from '../constants/URL_REGEX';

// The validation schema for creating commons (and creating typings by inferring them)
export const createCommonDataValidationScheme = yup.object({
  userId: yup.string().required(),

  name: yup.string().required(),

  image: yup.string()
    .test(
      'url',
      'You must provide a valid URL',
      (value) => new RegExp(URL_REGEX).test(value)
    )
    .required(),

  byline: yup.string(),

  description: yup.string(),

  links: yup.array(linkValidationSchema).optional(),

  searchable: yup.boolean(), //.default(true),
});
