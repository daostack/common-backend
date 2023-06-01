import { object, string, array, InferType } from 'yup';
import { Link, link } from './link';
import { tagValidationSchema } from './tag';

// The validation schema for creating a discussion
export const createDiscussionMessageDataValidationScheme = object({
  text: string()
    .when("images", {
      is: (images?: Link[]) => (images || []).length === 0,
      then: (string) => string.required(),
    })
    .when("files", {
      is: (files?: Link[]) => (files || []).length === 0,
      then: (string) => string.required(),
    }),

  ownerId: string().required(),

  commonId: string().required(),

  discussionId: string().uuid().required(),

  images: array(link).default([]),

  parentId: string().uuid().optional(),

  mentions: array().of(string().defined()).default([]),

  files: array().of(link).default([]),

  tags: array(tagValidationSchema).optional(),
});

export type CreateDiscussionMessage = InferType<typeof createDiscussionMessageDataValidationScheme>