import * as yup from 'yup';

import { linkValidationSchema } from './link';
import { URL_REGEX } from '../constants/URL_REGEX';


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

  searchable: yup.boolean(),

  // If gov becomes dynamic, false will be an option
  useTemplate: yup.boolean().oneOf([true]).required()
}).strict(true).noUnknown(true);
