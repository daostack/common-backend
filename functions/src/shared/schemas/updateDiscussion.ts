import { object, string, InferType } from "yup";

// The validation schema for creating a discussion
export const updateDiscussionDataValidationScheme = object({
  discussionId: string().required(),

  title: string().required(),

  message: string().required(),
});

export type UpdateDiscussion = InferType<
  typeof updateDiscussionDataValidationScheme
>;
