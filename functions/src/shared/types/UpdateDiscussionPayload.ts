import * as yup from "yup";
import { updateDiscussionDataValidationSchema } from "../schemas/updateDiscussionDataValidationSchema";

export type UpdateDiscussionPayload = yup.InferType<
  typeof updateDiscussionDataValidationSchema
>;
