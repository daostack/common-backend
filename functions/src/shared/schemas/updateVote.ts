import { string, object, InferType } from 'yup';
import { VOTE_OUTCOME } from '../enums/VOTE_OUTCOME';

export const updateVoteValidationScheme = object({
    voterId: string().required(),
    proposalId: string().required(),
    outcome: string().oneOf(Object.values(VOTE_OUTCOME)).defined().required()
});

export type UpdateVote = InferType<typeof updateVoteValidationScheme>