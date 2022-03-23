import * as yup from 'yup';

import { linkValidationSchema } from './link';
import { fileValidationSchema } from './file';
import { imageValidationSchema } from './image';

export const createFundingProposalValidationSchema = yup.object({
    commonId: yup
      .string()
      .uuid()
      .required(),
  
    proposerId: yup
      .string()
      .required(),
  
    title: yup
      .string()
      .required(),
  
    description: yup
      .string()
      .required(),
  
    amount: yup
      .number()
      .required(),
  
    links: yup.array(linkValidationSchema)
      .optional(),
  
    files: yup.array(fileValidationSchema)
      .optional(),
  
    images: yup.array(imageValidationSchema)
      .optional()
});
