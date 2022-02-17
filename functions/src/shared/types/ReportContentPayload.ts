import * as yup from "yup";
import { reportContentDataValidationScheme } from "../schemas/reportContentDataValidationScheme";

export type ReportContentPayload = yup.InferType<
  typeof reportContentDataValidationScheme
>;
