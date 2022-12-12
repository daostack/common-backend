import { string, array, boolean, object, number } from 'yup';

import { link } from './link';
import { unstructuredRule } from './governance/governanceTemplate/unstructuredRules';
import { price } from './price';


export const createCommonDataValidationScheme = object({
  userId: string().required(),

  name: string().required(),

  image: string().url().required(),

  byline: string().default(''),

  description: string().default(''),

  links: array(link).default([]),

  video: link.default(null).notRequired(),

  gallery: array(link).default([]),

  tags: array(string().required()).default([]),

  searchable: boolean().default(false),

  // If gov becomes dynamic, false will be an option
  useTemplate: boolean().oneOf([true]).required(),

  useDSG: boolean(),

  useHierarchy: boolean(),

  unstructuredRules: array().of(unstructuredRule).when('useTemplate', {
    is: true,
    then: (array) => array.max(32).default([])
  }),

  memberAdmittanceOptions: object({
    minFeeOneTime: price.shape({ amount: number().min(500).required() }).nullable(),

    minFeeMonthly: price.shape({ amount: number().min(500).required() }).nullable(),

    paymentMustGoThrough: boolean()
  })

}).noUnknown(true);
