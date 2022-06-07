import * as yup from 'yup';

// need to convert comments to actual validations
export const createSellerRequestValidationSchema = yup.object({
    payme_client_key: yup.string().required(),
    id: yup.string().required(), // our seller identifier
    seller_first_name: yup.string().required(),
    seller_last_name: yup.string().required(),
    seller_social_id: yup.string().required(),
    birthdate: yup.string().required(), // must be DD/MM/YYYY formatted
    gender: yup.number().required(), // 0 or 1
    seller_email: yup.string().required(),
    seller_phone: yup.string().required(),
    bank_code: yup.number().required(),
    bank_branch: yup.number().required(),
    bank_account_number: yup.number().required(),
    description: yup.string().required(), // limit to 255 chars just in case
    seller_inc: yup.number().required(), // show always be private (0)
    address_city: yup.string().required(),
    address_street: yup.string().required(),
    address_street_number: yup.number().required(),
    address_country: yup.string().required(),
    social_id_issued: yup.string().required(), // probably always IL at the moment, should be in enum
});
