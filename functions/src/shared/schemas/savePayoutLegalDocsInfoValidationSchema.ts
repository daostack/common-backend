import * as yup from 'yup';
import { legalDocInfoValidationSchema } from './legalDocInfoValidationSchema';

export const savePayoutLegalDocsInfoValidationSchema = yup.object({  
    proposalID: yup.string().required().uuid(),
    
    payoutLegalDocsInfo: yup.array(legalDocInfoValidationSchema).min(1).required(),
});
