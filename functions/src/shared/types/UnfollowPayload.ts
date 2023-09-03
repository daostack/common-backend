import * as yup from "yup";
import { unfollowCommonValidationScheme } from "../schemas";

export type UnfollowPayload = yup.InferType<
  typeof unfollowCommonValidationScheme
>;
