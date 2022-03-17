import * as yup from 'yup';
import { immediateContributionValidationSchema } from '../schemas/immediateContributionValidationSchema';

export type ImmediateContributionPayload = yup.InferType<typeof immediateContributionValidationSchema>;
