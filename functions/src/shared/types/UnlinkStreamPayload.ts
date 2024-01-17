import * as yup from "yup";
import { unlinkStreamValidationScheme } from "../schemas";

export type UnlinkStreamPayload = yup.InferType<
  typeof unlinkStreamValidationScheme
>;
