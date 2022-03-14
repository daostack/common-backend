import * as yup from 'yup';
import { createVoteValidationScheme } from '../schemas/createVote';

export type CreateVotePayload = yup.InferType<typeof createVoteValidationScheme>;
