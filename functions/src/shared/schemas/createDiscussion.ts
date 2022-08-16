import { string, array, object } from 'yup';

import { fileValidationSchema } from './file';
import { imageValidationSchema } from './image';


export const createDiscussionDataValidationScheme = object({

  title: string().required(),

  message: string().required(),

  ownerId: string().required(),

  commonId: string().required(),

  files: array(fileValidationSchema).optional(),

  images: array(imageValidationSchema).optional(),

  circleVisibility: array(string().uuid()).test('unique', 'circle Ids must be unique', (array) => {
    return array.length === new Set(array).size
  }).optional()

});
