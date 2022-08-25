import { Link, link } from './link';
import * as yup from 'yup';
import { tagValidationSchema } from './tag';

// The validation schema for creating a discussion
export const updateDiscussionMessageDataValidationScheme = yup.object({

  ownerId: yup.string().required(),

  discussionMessageId: yup.string().required(),

  text: yup.string().required(),

  images: yup.array(link).default([]),

  tags: yup.array(tagValidationSchema).optional(),

});

export interface UpdateDiscussionMessage {
  ownerId: string

  discussionMessageId: string

  text: string

  images: Link[]

  tags: { value?: string }[]

}