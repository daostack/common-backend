import { string, array, boolean, object } from 'yup';

import { linkValidationSchema } from './link';
import { URL_REGEX } from '../constants/URL_REGEX';
import { unstructuredRule } from './governance/governanceDraft';


export const createCommonDataValidationScheme = object({
  userId: string().required(),

  name: string().required(),

  image: string()
    .test(
      'url',
      'You must provide a valid URL',
      (value) => new RegExp(URL_REGEX).test(value)
    )
    .required(),

  byline: string(),

  description: string(),

  links: array(linkValidationSchema).optional(),

  searchable: boolean(),

  // If gov becomes dynamic, false will be an option
  useTemplate: boolean().oneOf([true]).required(),

  unstructuredRules: array().of(unstructuredRule).when('useTemplate', {
    is: true,
    then: array().of(unstructuredRule).min(1).max(32).required()
  })
}).strict(true).noUnknown(true);
