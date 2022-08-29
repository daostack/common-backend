import { string, mixed, object } from 'yup';
import { VOTE_OUTCOME } from '../enums/VOTE_OUTCOME';

export const updateVoteValidationScheme = object({
    voterId: string().required(),
    proposalId: string().required(),
    outcome: mixed<VOTE_OUTCOME>().oneOf(Object.values(VOTE_OUTCOME)).required()
});
