//import { IBaseEntity } from '../../IBaseEntity';
//export interface ISeller extends IBaseEntity {

import { firestore } from 'firebase-admin';
export interface ISeller {

    id: string,
    status: string,
    lastError: string,
    userId: string,
    createdAt: firestore.Timestamp,
    updatedAt: firestore.Timestamp,

    seller_id: string,
    seller_first_name: string,
    seller_last_name: string,
    seller_social_id: string,
    seller_birthdate: string,
    seller_social_id_issued: string,
    seller_gender: number,
    seller_email: string,
    seller_phone: string,
    seller_contact_email: string,
    seller_contact_phone: string,
    seller_bank_code: number,
    seller_bank_branch: number,
    seller_bank_account_number: string,
    seller_description: string,
    seller_site_url: string,
    seller_person_business_type: number,
    seller_inc: number,
    seller_inc_code: string,
    seller_retail_type: number,
    seller_merchant_name: string,
    seller_address_city: string,
    seller_address_street: string,
    seller_address_street_number: string,
    seller_address_country: string,
    market_fee: number
}