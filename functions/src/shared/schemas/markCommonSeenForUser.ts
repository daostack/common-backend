import { object, string } from "yup";

export const markCommonSeenForUserSchema = object({
  commonId: string().uuid().required(),

  userId: string().required(),
}).noUnknown(true);

export type MarkCommonSeenForUser = {
  commonId: string;
  userId: string;
};
