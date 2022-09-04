import { string, array, object } from 'yup';

import { link } from './link';


export const createDiscussionDataValidationScheme = object({

  title: string().required(),

  message: string().required(),

  ownerId: string().required(),

  commonId: string().required(),

  files: array(link).default([]).optional(),

  images: array(link).default([]).optional(),

  circleVisibility: array(string().uuid().required()).default([]).test('unique', 'circle Ids must be unique', (array) => {
    return array.length === new Set(array).size
  })

});
