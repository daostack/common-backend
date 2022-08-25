import * as yup from 'yup';
import { Link, link } from './link';
import { tagValidationSchema } from './tag';

// The validation schema for creating a discussion
export const createDiscussionMessageDataValidationScheme = yup.object({

  text: yup.string().required(),

  ownerId: yup.string().required(),

  commonId: yup.string().required(),

  discussionId: yup.string().uuid().required(),

  images: yup.array(link).default([]),

  parentId: yup.string().uuid().optional(),

  tags: yup.array(tagValidationSchema).optional(),

});

export interface CreateDiscussionMessage {
  text: string

  ownerId: string

  commonId: string

  discussionId: string

  images: Link[]

  parentId: string

  tags: { value?: string }[]

}