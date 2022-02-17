import * as yup from "yup";
import { showContentDataValidationScheme } from "../schemas/showContentDataValidationScheme";

export type ShowContentPayload = yup.InferType<
  typeof showContentDataValidationScheme
>;
