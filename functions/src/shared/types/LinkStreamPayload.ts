import * as yup from "yup";
import { linkStreamValidationScheme } from "../schemas";

export type LinkStreamPayload = yup.InferType<
  typeof linkStreamValidationScheme
>;
