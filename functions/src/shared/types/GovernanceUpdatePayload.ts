import * as yup from 'yup';
import { governanceUpdateRulesValidationSchema } from '../schemas/governanceUpdate';

export type GovernanceUpdateRulesPayload = yup.InferType<typeof governanceUpdateRulesValidationSchema>