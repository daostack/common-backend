import * as yup from 'yup';
import { imageValidationSchema } from './image';
import { tagValidationSchema } from './tag';

// The validation schema for creating a discussion
export const updateDiscussionMessageDataValidationScheme = yup.object({

  ownerId: yup.string().required(),

  discussionMessageId: yup.string().required(),

  text: yup.string().required(),

  images: yup.array(imageValidationSchema).optional(),

  tags: yup.array(tagValidationSchema).optional(),

});
