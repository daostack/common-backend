import { string, array, boolean, number, object } from 'yup';

import { link } from './link';
import { unstructuredRule } from './governance/governanceTemplate/unstructuredRules';


export const createCommonDataValidationScheme = object({
  userId: string().required(),

  name: string().required(),

  image: string().url().required(),

  byline: string().default(''),

  description: string().default(''),

  links: array(link).default([]).optional(),

  searchable: boolean().default(false),

  // If gov becomes dynamic, false will be an option
  useTemplate: boolean().oneOf([true]).required(),

  useDSG: boolean(),

  unstructuredRules: array().of(unstructuredRule).when('useTemplate', {
    is: true,
    then: (array) => array.min(1).max(32).required()
  }),

  memberAdmittanceOptions: object({
    minFeeOneTime: number().integer().min(0),

    minFeeMonthly: number().integer().min(0),

    paymentMustGoThrough: boolean()
  })

}).noUnknown(true);
