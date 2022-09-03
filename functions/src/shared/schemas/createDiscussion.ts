import { string, array, object } from 'yup';

import { link } from './link';


export const createDiscussionDataValidationScheme = object({

  title: string().required(),

  message: string().required(),

  ownerId: string().required(),

  commonId: string().required(),

  files: array(link).optional(),

  images: array(link).optional(),

  circleVisibility: array(string().uuid()).default([]).test('unique', 'circle Ids must be unique', (array) => {
    return array.length === new Set(array).size
  })

});
