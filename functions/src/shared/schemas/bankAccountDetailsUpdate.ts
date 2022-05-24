import * as yup from 'yup';

import { DocInfoValidationSchema } from './DocInfo';

export const bankAccountDetailsUpdateValidationSchema = yup.object({
    /**
    * Id Number of the bank account holder.
    */
    idNumber: yup.number(),

    /**
    * Bank name.
    */
    bankName: yup.string(),

    /**
    * Bank code.
    */
    bankCode: yup.number(),

    /**
     * Branch number.
    */
    branchNumber: yup.number(),

    /**
     * Account number.
    */
    accountNumber: yup.number(),

    /**
     * Identification documents (social id, bank confirmation)
     */
    identificationDocs: yup.array(DocInfoValidationSchema).min(2).required(),

    /**
     * Account holder full name.
    */
    accountHolderFullName: yup.string(),

    /**
    * Id Number of the bank account holder.
    */
    socialId: yup.number(),

    socialIdIssueDate: yup.string(),

    /**
     * City portion of the address.
    */
    city: yup.string(),

    /**
     * Country portion of the address. Formatted as a
     * two-letter country code specified in ISO 3166-1 alpha-2.
    */
    country: yup.string(),

    streetAddress: yup.string(),

    streetNumber: yup.number(),

    birthdate: yup.string(),

    gender: yup.number().oneOf([0, 1]), // Seller's gender ( 0- Male, 1- Female)

    phoneNumber: yup.string()
});
