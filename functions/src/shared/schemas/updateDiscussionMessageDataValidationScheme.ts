import * as yup from 'yup';
import { imageValidationSchema } from './imageValidationSchema';
import { tagValidationSchema } from './tagValidationSchema';

// The validation schema for creating a discussion
export const updateDiscussionMessageDataValidationScheme = yup.object({

  text: yup.string().required(),

  ownerId: yup.string().required(),

  commonId: yup.string().required(),
  
  discussionId: yup.string().required(),

  parentId: yup.string().optional(),

  images: yup.array(imageValidationSchema).optional(),

  tags: yup.array(tagValidationSchema).optional(),  

});
