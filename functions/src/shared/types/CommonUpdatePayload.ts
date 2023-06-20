import * as yup from "yup";
import { commonUpdateDataValidationScheme } from "../schemas";

export type CommonUpdatePayload = yup.InferType<
  typeof commonUpdateDataValidationScheme
>;
