import { string, object, array, InferType } from 'yup';
import { URL_REGEX } from '../constants/URL_REGEX';
import { unstructuredRule } from './governance/governanceDraft';
import { link } from './link';


export const createSubCommon = object({
  userId: string().uuid().required(),

  commonId: string().uuid().required(),

  circleId: string().uuid().required(),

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

  links: array(link).optional(),

  unstructuredRules: array().of(unstructuredRule).min(1).max(32).required()

}).strict(true).noUnknown(true);

export type CreateSubCommonPayload = InferType<typeof createSubCommon>;
