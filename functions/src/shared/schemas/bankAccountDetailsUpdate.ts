import * as yup from 'yup';

import { DocInfoValidationSchema } from './DocInfo';

export const bankAccountDetailsUpdateValidationSchema = yup.object({
    /**
    * Id Number of the bank account holder.
    */
    idNumber: yup.number().optional(),

    /**
    * Bank name.
    */
    bankName: yup.string().optional(),

    /**
    * Bank code.
    */
    bankCode: yup.number().optional(),

    /**
     * Branch number.
    */
    branchNumber: yup.number().optional(),

    /**
     * Account number.
    */
    accountNumber: yup.number().optional(),

    /**
     * Identification documents (social id, bank confirmation)
     */
    identificationDocs: yup.array(DocInfoValidationSchema).min(2).optional(),

    /**
     * Account holder full name.
    */
    accountHolderFullName: yup.string().optional(),

    /**
    * Id Number of the bank account holder.
    */
    socialId: yup.string().optional(),

    socialIdIssueDate: yup.string().optional(),

    /**
     * City portion of the address.
    */
    city: yup.string().optional(),

    /**
     * Country portion of the address. Formatted as a
     * two-letter country code specified in ISO 3166-1 alpha-2.
    */
    country: yup.string().optional(),

    streetAddress: yup.string().optional(),

    streetNumber: yup.number().optional(),

    birthdate: yup.string().optional(),

    gender: yup.number().oneOf([0, 1]).optional(), // Seller's gender ( 0- Male, 1- Female)

    phoneNumber: yup.string().optional()

}).noUnknown(true).strict(true)



