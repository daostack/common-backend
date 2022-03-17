import * as yup from 'yup';
import { immediateContributionValidationSchema } from '../schemas/immediateContribution';

export type ImmediateContributionPayload = yup.InferType<typeof immediateContributionValidationSchema>;
