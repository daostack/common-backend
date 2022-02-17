import * as yup from "yup";
import { createCommonDataValidationScheme } from "../schemas/createCommonDataValidationScheme";

export type CreateCommonPayload = yup.InferType<
  typeof createCommonDataValidationScheme
>;
