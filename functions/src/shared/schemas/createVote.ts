import * as yup from 'yup';
import { VOTE_OUTCOME } from '../enums/VOTE_OUTCOME';

export const createVoteValidationScheme = yup.object({
  voterId: yup.string()
    .required(),

  proposalId: yup.string()
    .uuid()
    .required(),

  outcome: yup.mixed<VOTE_OUTCOME>().oneOf(Object.values(VOTE_OUTCOME)).required()
}).strict(true).noUnknown(true);
