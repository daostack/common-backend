import { object, string } from "yup";

export const markCommonUnseenForUserSchema = object({
  commonId: string().uuid().required(),

  userId: string().required(),
}).noUnknown(true);

export type MarkCommonUnseenForUser = {
  commonId: string;
  userId: string;
};
