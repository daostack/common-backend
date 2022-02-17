import * as yup from "yup";
import { deactivateCommonDataValidationScheme } from "../schemas/deactivateCommonDataValidationScheme";

export type DeactivateCommonPayload = yup.InferType<
  typeof deactivateCommonDataValidationScheme
>;
