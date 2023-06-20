import * as yup from "yup";
import { createVoteValidationScheme } from "../schemas";

export type CreateVotePayload = yup.InferType<
  typeof createVoteValidationScheme
>;
