import * as yup from "yup";
import { hideContentDataValidationScheme } from "../schemas";

export type HideContentPayload = yup.InferType<
  typeof hideContentDataValidationScheme
>;
