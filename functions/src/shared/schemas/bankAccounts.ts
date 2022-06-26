import * as yup from 'yup';
import { DATE_REGEX } from '../constants/DATE_REGEX';
import { EMAIL_REGEX } from '../constants/EMAIL_REGEX';
import { DocInfoValidationSchema } from './DocInfo';
import gPhoneNumber from 'google-libphonenumber';

const phoneUtil = gPhoneNumber.PhoneNumberUtil.getInstance();

const ISRAEL_COUNTRY_CODE = 'IL';

export const bankAccountDetailsValidationSchema = yup.object({
    /**
     * Bank code.
    */
    bankCode: yup.number().oneOf([4, 9, 10, 12, 13, 14, 17, 20, 23, 26, 31, 34, 39, 46, 52, 54, 68, 77, 92, 91]).required(),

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
    country: yup.string().oneOf(['IL']).required(),

    streetAddress: yup.string().required(),

    firstName: yup.string().min(1).matches(/^[aA-zZ\s]+$/, "Only alphabets are allowed for this field ")
        .required(),

    lastName: yup.string().min(1).matches(/^[aA-zZ\s]+$/, "Only alphabets are allowed for this field ")
        .required(),

    streetNumber: yup.number().required(),

    socialIdIssueDate: yup.string().test(
        'date',
        'You must provide a valid (e.g 01/01/2000) date',
        (value) => new RegExp(DATE_REGEX).test(value)
    ).required(),

    birthdate: yup.string().test(
        'date',
        'You must provide a valid (e.g 01/01/2000) date',
        (value) => new RegExp(DATE_REGEX).test(value)
    ).required(),

    gender: yup.number().oneOf([0, 1]).required(), // Seller's gender ( 0- Male, 1- Female)

    phoneNumber: yup.string().test('phone', 'invalid phone', (value: string) => {
        try {
            const phoneNumber = phoneUtil.parseAndKeepRawInput(value, ISRAEL_COUNTRY_CODE);

            if (!phoneUtil.isPossibleNumber(phoneNumber)) {
                return false;
            }

            return phoneUtil.isValidNumberForRegion(phoneNumber, ISRAEL_COUNTRY_CODE);
        } catch {
            return false;
        }
    }).required(),

    /**
     * ID number of Israli users
     */
    socialId: yup.string().length(9).required(),

    email: yup
        .string()
        .test('senderEmail', 'You must provide a valid email address', (value) => {
            return new RegExp(EMAIL_REGEX).test(value);
        })
        .required(),
}).noUnknown();
