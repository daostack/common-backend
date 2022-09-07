import { object, string, array } from 'yup';
import { unstructuredRule } from './governance/governanceTemplate/unstructuredRules';


export const commonUpdateDataValidationScheme = object({
  commonId: string()
    .required(),

  userId: string()
    .required(),

  changes: object({
    name: string().optional(),
    byline: string().optional(),
    description: string().optional(),
    image: string().url().optional(),
    links: string().url().optional(),
    rules: array().of(unstructuredRule).when('useTemplate', {
      is: true,
      then: (array: any) => array.min(1).max(32).required()
    })
  })
});
