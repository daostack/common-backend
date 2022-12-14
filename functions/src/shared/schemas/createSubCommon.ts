import { string, object, array, InferType } from 'yup';
import { unstructuredRule } from './governance/governanceTemplate/unstructuredRules';
import { createCommonDataValidationScheme } from './createCommon';

export const createSubCommon = createCommonDataValidationScheme.pick(
  [
    'userId',
    'name',
    'image',
    'byline',
    'description',
    'links',
    'video',
    'gallery',
    'tags',
  ]
)
  .concat(object({
    commonId: string().uuid().required(),

    circleId: string().uuid().required(),

    unstructuredRules: array().of(unstructuredRule).min(1).max(32).required()
  })).noUnknown(true);

export type CreateSubCommonPayload = InferType<typeof createSubCommon>;
