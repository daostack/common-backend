import { object, string, array, InferType, boolean } from "yup";
import { Link, link } from "./link";
import { tagValidationSchema } from "./tag";
import { file } from "./file";

// The validation schema for creating a discussion
export const createDiscussionMessageDataValidationScheme = object({
  text: string()
    .when(["images", "files"], {
      is: (images?: Link[], files?: []) =>
        [...(images || []), ...(files || [])].length === 0,
      then: (string) => string.required(),
    })
    .default(""),

  ownerId: string().required(),

  commonId: string().required(),

  discussionId: string().uuid().required(),

  images: array(link).default([]),

  parentId: string().uuid().optional(),

  id: string().uuid().optional(),

  mentions: array().of(string().defined()).default([]),

  files: array().of(file).default([]),

  tags: array(tagValidationSchema).optional(),

  hasUncheckedItems: boolean().default(false),
});

export type CreateDiscussionMessage = InferType<
  typeof createDiscussionMessageDataValidationScheme
>;
