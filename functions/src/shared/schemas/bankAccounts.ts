import { object, number, string, array } from 'yup';
import { DATE_REGEX } from '../constants/DATE_REGEX';
import { DocInfoValidationSchema } from './DocInfo';
import gPhoneNumber from 'google-libphonenumber';

const phoneUtil = gPhoneNumber.PhoneNumberUtil.getInstance();

const ISRAEL_COUNTRY_CODE = 'IL';

export const bankAccountDetailsValidationSchema = object({
    /**
     * Bank code.
    */
    bankCode: number().oneOf([4, 9, 10, 12, 13, 14, 17, 20, 23, 26, 31, 34, 39, 46, 52, 54, 68, 77, 92, 91]).required(),

    /**
     * Branch number.
    */
    branchNumber: number().required(),

    /**
     * Account number.
    */
    accountNumber: number().required(),

    /**
     * Identification documents (social id, bank confirmation)
     */
    identificationDocs: array(DocInfoValidationSchema).min(2).required(),

    /**
     * City portion of the address.
    */
    city: string().required(),

    /**
     * Country portion of the address. Formatted as a
     * two-letter country code specified in ISO 3166-1 alpha-2.
    */
    country: string().oneOf(['IL']).required(),

    streetAddress: string().required(),

    firstName: string().min(1).matches(/^[aA-zZ\s]+$/, "Only alphabets are allowed for this field ")
        .required(),

    lastName: string().min(1).matches(/^[aA-zZ\s]+$/, "Only alphabets are allowed for this field ")
        .required(),

    streetNumber: number().required(),

    socialIdIssueDate: string().required().test(
        'date',
        'You must provide a valid (e.g 01/01/2000) date',
        (value) => new RegExp(DATE_REGEX).test(value)
    ),

    birthdate: string().required().test(
        'date',
        'You must provide a valid (e.g 01/01/2000) date',
        (value) => new RegExp(DATE_REGEX).test(value)
    ),

    gender: number().oneOf([0, 1]).required(), // Seller's gender ( 0- Male, 1- Female)

    phoneNumber: string().required().test('phone', 'invalid phone', (value: string) => {
        try {
            const phoneNumber = phoneUtil.parseAndKeepRawInput(value, ISRAEL_COUNTRY_CODE);

            if (!phoneUtil.isPossibleNumber(phoneNumber)) {
                return false;
            }

            return phoneUtil.isValidNumberForRegion(phoneNumber, ISRAEL_COUNTRY_CODE);
        } catch {
            return false;
        }
    }),

    /**
     * ID number of Israli users
     */
    socialId: string().length(9).required(),

    email: string()
        .email()
        .required(),

}).noUnknown();
