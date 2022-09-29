import { string, object, array, InferType } from 'yup';
import { unstructuredRule } from './governance/governanceTemplate/unstructuredRules';
import { link } from './link';


export const createSubCommon = object({
  userId: string().required(),

  commonId: string().uuid().required(),

  circleId: string().uuid().required(),

  name: string().required(),

  image: string().url().required(),

  byline: string().default(''),

  description: string().default(''),

  links: array(link).default([]).optional(),

  unstructuredRules: array().of(unstructuredRule).min(1).max(32).required()

}).noUnknown(true);

export type CreateSubCommonPayload = InferType<typeof createSubCommon>;
