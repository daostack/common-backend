import * as yup from 'yup';
import { VOTE_OUTCOME } from '../enums/VOTE_OUTCOME';

export const updateVoteValidationScheme = yup.object({
    voterId: yup.string().required(),
    proposalId: yup.string().required(),
    outcome: yup.string().required().oneOf(Object.values(VOTE_OUTCOME))
});
