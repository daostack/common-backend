import * as yup from 'yup';
import { discardVoteValidationScheme } from '../schemas/discardVote';

export type DiscardVotePayload = yup.InferType<typeof discardVoteValidationScheme>;
