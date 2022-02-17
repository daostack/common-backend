import * as yup from "yup";
import { updateUserValidationSchema } from "../schemas/updateUserValidationSchema";

export type UpdateUserPayload = yup.InferType<
  typeof updateUserValidationSchema
>;
