import { link } from "./link";
import { file } from "./file";
import { object, string, array, InferType } from "yup";
import { tagValidationSchema } from "./tag";

// The validation schema for creating a discussion
export const updateDiscussionMessageDataValidationScheme = object({
  ownerId: string().required(),

  discussionMessageId: string().required(),

  text: string().required(),

  parentId: string(),

  images: array(link).optional(),

  files: array(file).optional(),

  tags: array(tagValidationSchema).default([]).optional(),

  mentions: array().of(string().defined()).optional(),
});

export type UpdateDiscussionMessage = InferType<
  typeof updateDiscussionMessageDataValidationScheme
>;
