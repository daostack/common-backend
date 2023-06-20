import * as yup from "yup";
import { leaveCommonDataValidationScheme } from "../schemas";
export type LeaveCommonPayload = yup.InferType<
  typeof leaveCommonDataValidationScheme
>;
