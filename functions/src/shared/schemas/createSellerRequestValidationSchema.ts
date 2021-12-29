import * as yup from 'yup';

// need to convert comments to actual validations
export const createSellerRequestValidationSchema = yup.object({
    payme_client_key: yup.string().required(),
    seller_id: yup.string().required(), // our seller identifier
    seller_first_name: yup.string().required(),
    seller_last_name: yup.string().required(),
    seller_social_id: yup.string().required(),
    seller_birthdate: yup.string().required(), // must be DD/MM/YYYY formatted
    seller_social_id_issued: yup.string().required(), // must be DD/MM/YYYY formatted
    seller_gender: yup.number().required(), // 0 or 1
    seller_email: yup.string().required(),
    seller_phone: yup.string().required(),
    seller_bank_code: yup.number().required(),
    seller_bank_branch: yup.number().required(),
    seller_bank_account_number: yup.number().required(),
    seller_description: yup.string().required(), // limit to 255 chars just in case
    seller_site_url: yup.string().required(), // regex url check ?
    seller_person_business_type: yup.string().required(), // need to add seller business category types? or will it always be same option?
    seller_inc: yup.number().required(), // show always be private (0)
    seller_registration_date: yup.string().required(), // must be DD/MM/YYYY formatted
    seller_address_city: yup.string().required(),
    seller_address_street: yup.string().required(),
    seller_address_street_number: yup.number().required(),
    seller_address_country: yup.string().required(), // probably always IL at the moment, should be in enum
});
