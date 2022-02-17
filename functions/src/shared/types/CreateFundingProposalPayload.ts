import * as yup from "yup";
import { createFundingProposalValidationSchema } from "../schemas/createFundingProposalValidationSchema";

export type CreateFundingProposalPayload = yup.InferType<
  typeof createFundingProposalValidationSchema
>;
