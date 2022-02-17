import * as yup from "yup";
import { discardVoteValidationScheme } from "../schemas/discardVoteValidationScheme";

export type DiscardVotePayload = yup.InferType<
  typeof discardVoteValidationScheme
>;
