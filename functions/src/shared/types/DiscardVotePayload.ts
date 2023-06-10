import * as yup from "yup";
import { discardVoteValidationScheme } from "../schemas";

export type DiscardVotePayload = yup.InferType<
  typeof discardVoteValidationScheme
>;
