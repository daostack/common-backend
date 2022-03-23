import * as yup from 'yup';
import { DocInfoValidationSchema } from './DocInfo';

export const addPayoutDocsInfoValidationSchema = yup.object({
    proposalID: yup.string().required(),

    payoutDocs: yup.array(DocInfoValidationSchema).min(1).required(),

    payoutDocsComment: yup.string().optional()
});
