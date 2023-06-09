import * as yup from "yup";
import { updateUserValidationSchema } from "../schemas";

export type UpdateUserPayload = yup.InferType<
  typeof updateUserValidationSchema
>;
