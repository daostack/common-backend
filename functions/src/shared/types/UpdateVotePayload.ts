import * as yup from 'yup';
import { updateVoteValidationScheme } from '../schemas/updateVote';

export type UpdateVotePayload = yup.InferType<typeof updateVoteValidationScheme>;
