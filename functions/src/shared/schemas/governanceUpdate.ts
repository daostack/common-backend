import { object, string, array } from 'yup';
import { unstructuredRules } from './governance/governanceTemplate/unstructuredRules';

export const governanceUpdateRulesValidationSchema = object({
	governanceId: string().required(),

	userId: string().required(),

	changes: object({
		unstructuredRules: array().of(unstructuredRules).required(),
	}).required(),
}).required()