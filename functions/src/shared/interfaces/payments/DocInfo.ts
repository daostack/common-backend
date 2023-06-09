import * as yup from "yup";
import { DocInfoValidationSchema } from "../../schemas";

export type DocInfo = yup.InferType<typeof DocInfoValidationSchema>;
