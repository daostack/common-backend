import * as yup from "yup";
import { hideContentDataValidationScheme } from "../schemas/hideContentDataValidationScheme";

export type HideContentPayload = yup.InferType<
  typeof hideContentDataValidationScheme
>;
