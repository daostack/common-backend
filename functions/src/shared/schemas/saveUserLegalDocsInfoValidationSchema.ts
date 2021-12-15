import * as yup from 'yup';
import { legalDocInfoValidationSchema } from './legalDocInfoValidationSchema';

export const saveUserLegalDocsInfoValidationSchema = yup.object({  
    userID: yup.string().required().uuid(),
    
    legalDocsInfo: yup.array(legalDocInfoValidationSchema).min(1).required(),
});
