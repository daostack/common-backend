import * as yup from 'yup';
import { imageValidationSchema } from './imageValidationSchema';
import { tagValidationSchema } from './tagValidationSchema';

// The validation schema for creating a discussion
export const updateDiscussionMessageDataValidationScheme = yup.object({

  ownerId: yup.string().required(),
  
  text: yup.string().required(),

  images: yup.array(imageValidationSchema).optional(),

  tags: yup.array(tagValidationSchema).optional(),  

});
