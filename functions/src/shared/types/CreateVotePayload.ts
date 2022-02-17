import * as yup from "yup";
import { createVoteValidationScheme } from "../schemas/createVoteValidationScheme";

export type CreateVotePayload = yup.InferType<
  typeof createVoteValidationScheme
>;
