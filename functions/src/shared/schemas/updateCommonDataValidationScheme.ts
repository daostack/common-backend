import * as yup from 'yup';

import { commonRuleValidationSchema } from './commonRuleValidationSchema';
import { URL_REGEX } from '../constants/URL_REGEX';

export const updateCommonDataValidationScheme = yup.object({
    commonId: yup
      .string()
      .required(),
  
    userId: yup
      .string()
      .required(),
  
    changes: yup.object({
      name: yup.string().optional(),
      rules: yup.array(commonRuleValidationSchema).optional(),
  
      metadata: yup.object({
        byline: yup.string().optional(),
        description: yup.string().optional()
      }),
      image: yup.string()
        .test('url', 'You must provide a valid URL', (value) => {
          return new RegExp(URL_REGEX).test(value);
        })
        .optional()
    })
});
