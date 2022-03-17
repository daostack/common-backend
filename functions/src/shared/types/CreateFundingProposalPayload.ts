import * as yup from 'yup';
import { createFundingProposalValidationSchema } from '../schemas/createFundingProposal';

export type CreateFundingProposalPayload = yup.InferType<typeof createFundingProposalValidationSchema>;
