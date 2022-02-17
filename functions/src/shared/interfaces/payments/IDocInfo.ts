import * as yup from "yup";
import { DocInfoValidationSchema } from "../../schemas/DocInfoValidationSchema";

export interface IDocInfo
  extends yup.InferType<typeof DocInfoValidationSchema> {}
