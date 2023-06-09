import * as yup from "yup";
import { addPayoutDocsInfoValidationSchema } from "../schemas";

export type AddPayoutDocs = yup.InferType<
  typeof addPayoutDocsInfoValidationSchema
>;
