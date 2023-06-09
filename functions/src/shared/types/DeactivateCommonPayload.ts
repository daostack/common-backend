import * as yup from "yup";
import { deactivateCommonDataValidationScheme } from "../schemas";

export type DeactivateCommonPayload = yup.InferType<
  typeof deactivateCommonDataValidationScheme
>;
