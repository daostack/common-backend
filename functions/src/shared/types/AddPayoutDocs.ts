import * as yup from "yup";
import { addPayoutDocsInfoValidationSchema } from "../schemas/addPayoutDocsInfoValidationSchema";

export type AddPayoutDocs = yup.InferType<
  typeof addPayoutDocsInfoValidationSchema
>;
