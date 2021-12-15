import * as yup from 'yup';

export const IBillingDetailsUpdateValidationSchema = yup.object({
    /**
    * Full name of the card or bank account holder.
    */
    name: yup.string(),

    /**
     * City portion of the address.
    */

    city: yup.string(),

    /**
     * Country portion of the address. Formatted as a
     * two-letter country code specified in ISO 3166-1 alpha-2.
    */
    country: yup.string(),

    /**
     * Line one of the street address.
    */
    line1: yup.string(),

    /**
     * Line two of the street address. Optional
    */
    line2: yup.string(),

    /**
     * State / County / Province / Region portion of the address. It is optional
     * except if the country is US or Canada district is required and
     * should use the two-letter code for the subdivision.
    */
    district: yup.string(),

    /**
     * Postal / ZIP code of the address.
    */
    postalCode: yup.string(),

    /**
     * user id
     */
    userId: yup.string().required()
});

export type IBillingDetailsUpdate = yup.InferType<typeof IBillingDetailsUpdateValidationSchema>;