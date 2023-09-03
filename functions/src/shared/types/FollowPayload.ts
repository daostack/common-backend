import * as yup from "yup";
import { deactivateCommonDataValidationScheme } from "../schemas";

export type FollowPayload = yup.InferType<
  typeof deactivateCommonDataValidationScheme
>;
