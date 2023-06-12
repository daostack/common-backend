import * as yup from "yup";
import { updateDiscussionMessageDataValidationScheme } from "../schemas";

export type UpdateDiscussionMessagePayload = yup.InferType<
  typeof updateDiscussionMessageDataValidationScheme
>;
