import { object, string, mixed, InferType } from 'yup';
import { VOTE_OUTCOME } from '../enums/VOTE_OUTCOME';

export const createVoteValidationScheme = object({
  voterId: string()
    .required(),

  proposalId: string()
    .uuid()
    .required(),

  outcome: mixed<VOTE_OUTCOME>().oneOf(Object.values(VOTE_OUTCOME)).required()
}).noUnknown(true);

export type CreateVoteArgs = InferType<typeof createVoteValidationScheme>
