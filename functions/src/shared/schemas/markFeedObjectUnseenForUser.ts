import { object, string, InferType } from "yup";

export const markFeedObjectUnseenForUser = object({
  feedObjectId: string().uuid().required(),

  commonId: string().uuid().required(),

  userId: string().required(),
}).noUnknown(true);

export type MarkFeedObjectUneenForUser = InferType<
  typeof markFeedObjectUnseenForUser
>;
