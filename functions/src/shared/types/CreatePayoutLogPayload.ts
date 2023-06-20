import * as yup from "yup";
import { createPayoutLogDataValidationScheme } from "../schemas";

export type CreatePayoutLogPayload = yup.InferType<
  typeof createPayoutLogDataValidationScheme
>;
