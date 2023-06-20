import * as yup from "yup";
import { createCommonDataValidationScheme } from "../schemas";

export type CreateCommonPayload = yup.InferType<
  typeof createCommonDataValidationScheme
>;
