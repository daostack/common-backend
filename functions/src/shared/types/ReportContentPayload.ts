import * as yup from "yup";
import { reportContentDataValidationScheme } from "../schemas";

export type ReportContentPayload = yup.InferType<
  typeof reportContentDataValidationScheme
>;
