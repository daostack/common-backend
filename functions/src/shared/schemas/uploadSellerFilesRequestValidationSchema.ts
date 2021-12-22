import * as yup from 'yup';
import { sellerFileValidationSchema } from './sellerFileValidationSchema';
import { LANGUAGES } from '../enums/payme/LANGUAGES';

export const uploadSellerFilesRequestValidationSchema = yup.object({
    //private key provided by us for authentication (XXXXXXXX)
    payme_client_key: yup.string().required(),

    //PayMe unique seller ID (XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX)
    seller_payme_id: yup.string().required(),

    //array of files according to the format described in the schema
    seller_files: yup.array(sellerFileValidationSchema).min(1).required(),

    //changes the error message language to English. Default value is Hebrew
    language: yup.string().optional().oneOf(Object.values(LANGUAGES)),
});
