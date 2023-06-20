import * as yup from "yup";
import { createDiscussionMessageDataValidationScheme } from "../schemas";

export type CreateDiscussionMessagePayload = yup.InferType<
  typeof createDiscussionMessageDataValidationScheme
>;
