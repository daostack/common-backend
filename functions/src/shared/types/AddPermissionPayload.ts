import * as yup from "yup";
import { addPermissionDataValidationScheme } from "../schemas/addPermissionDataValidationScheme";

export type AddPermissionPayload = yup.InferType<
  typeof addPermissionDataValidationScheme
>;
