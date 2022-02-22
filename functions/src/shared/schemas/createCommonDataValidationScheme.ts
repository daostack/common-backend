import * as yup from 'yup';

import { linkValidationSchema } from './linkValidationSchema';
import { commonRuleValidationSchema } from './commonRuleValidationSchema';
import { URL_REGEX } from '../constants/URL_REGEX';
import { CONTRIBUTIONS } from '../enums/CONTRIBUTIONS';

// The validation schema for creating commons (and creating typings by inferring them)
export const createCommonDataValidationScheme = yup.object({
    userId: yup.string().required(),
  
    name: yup.string().required(),
  
    image: yup.string()
      .test('url', 'You must provide a valid URL', (value) => {
        return new RegExp(URL_REGEX).test(value);
      })
      .required(),
  
    byline: yup.string(),
  
    description: yup.string(),
  
    contributionAmount: yup.number().min(0).required(),
  
    contributionType: yup
      .string()
      .oneOf(Object.values(CONTRIBUTIONS))
      .default(CONTRIBUTIONS.ONE_TIME)
      .required(),
  
    rules: yup.array(commonRuleValidationSchema).optional(),
  
    links: yup.array(linkValidationSchema).optional(),
  
    zeroContribution: yup.boolean(),
  
    searchable: yup.boolean(), //.default(true),
  
});
