import * as yup from 'yup';

import { fileValidationSchema } from './file';
import { imageValidationSchema } from './image';

// The validation schema for creating a discussion
export const createDiscussionDataValidationScheme = yup.object({

  title: yup.string().required(),

  message: yup.string().required(),

  ownerId: yup.string().required(),

  commonId: yup.string().required(),

  files: yup.array(fileValidationSchema).optional(),

  images: yup.array(imageValidationSchema).optional()

});
