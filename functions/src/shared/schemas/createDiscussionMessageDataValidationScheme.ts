import * as yup from 'yup';
import { imageValidationSchema } from './imageValidationSchema';
import { tagValidationSchema } from './tagValidationSchema';

// The validation schema for creating a discussion
export const createDiscussionMessageDataValidationScheme = yup.object({

  text: yup.string().required(),

  ownerId: yup.string().required(),

  commonId: yup.string().required(),
  
  discussionId: yup.string().required(),

  images: yup.array(imageValidationSchema).optional(),

  parentId: yup.string().optional(),

  tags: yup.array(tagValidationSchema).optional(),  

});
