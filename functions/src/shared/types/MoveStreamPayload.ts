import * as yup from "yup";
import { moveStreamValidationScheme } from "../schemas";

export type MoveStreamPayload = yup.InferType<
  typeof moveStreamValidationScheme
>;
