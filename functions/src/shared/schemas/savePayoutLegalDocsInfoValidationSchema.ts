import * as yup from 'yup';
import { payoutLegalDocInfoValidationSchema } from './payoutLegalDocInfoValidationSchema';

export const savePayoutLegalDocsInfoValidationSchema = yup.object({  
    proposalId: yup.string().required().uuid(),
    
    payoutLegalDocsInfo: yup.array(payoutLegalDocInfoValidationSchema).min(1).required(),
});
