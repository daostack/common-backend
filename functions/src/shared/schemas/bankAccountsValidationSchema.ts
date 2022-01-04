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
     * Identification documents (social id, bank confirmation)
     */
    identificationDocs: yup.array(DocInfoValidationSchema).min(2).required(),

    /**
     * City portion of the address.
    */
    city: yup.string().required(),

    /**
     * Country portion of the address. Formatted as a
     * two-letter country code specified in ISO 3166-1 alpha-2.
    */
    country: yup.string().required(),

    businessRegistrationDate: yup.string().required(),

    streetAddress: yup.string().required(),

    streetNumber: yup.number().required(),

    socialIdIssueDate: yup.string().required(),

    birthdate: yup.string().required(),

    gender: yup.number().oneOf([0, 1]).required(),

    phoneNumber: yup.string().required(),

    /**
     * ID number of Israli users
     */
    socialId: yup.string().when("country", {
        is: "IL",
        then: yup.string().required()
    })
});
