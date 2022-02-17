import * as yup from "yup";
import { updateCommonDataValidationScheme } from "../schemas/updateCommonDataValidationScheme";

export type UpdateCommonPayload = yup.InferType<
  typeof updateCommonDataValidationScheme
>;
