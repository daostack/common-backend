import * as yup from 'yup';
import { DocInfoValidationSchema } from './DocInfoValidationSchema';


export const bankAccountDetailsValidationSchema = yup.object({
    /**
     * Bank name.
    */
    bankName: yup.string().required(),

    /**
     * Bank code.
    */
     bankCode: yup.number().required(),

    /**
     * Branch number.
    */
    branchNumber: yup.number().required(),

    /**
     * Account number.
    */
    accountNumber: yup.number().required(),

    /**
     * Account holder full name.
    */
    accountHolderFullName: yup.string().required(),

    /**
     * Identification documents (social id, bank confirmation)
     */
    identificationDocs: yup.array(DocInfoValidationSchema).min(2).required(),
});
