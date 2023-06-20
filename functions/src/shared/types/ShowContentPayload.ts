import * as yup from "yup";
import { showContentDataValidationScheme } from "../schemas";

export type ShowContentPayload = yup.InferType<
  typeof showContentDataValidationScheme
>;
