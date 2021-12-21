import * as yup from 'yup';
import { legalDocInfoValidationSchema } from './legalDocInfoValidationSchema';

export const saveLegalDocsInfoValidationSchema = yup.object({  
    proposalID: yup.string().required().uuid(),
    
    legalDocsInfo: yup.array(legalDocInfoValidationSchema).min(1).required(),
});
