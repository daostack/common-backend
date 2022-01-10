import { v4 } from 'uuid';

export const sellerRandomMock = (payme_client_key, seller_id) => {
    return {
        seller_id,
        payme_client_key,
        seller_first_name: 'what',
        seller_last_name: 'whatson',
        seller_email: `${v4()}@test.com`,
        seller_site_url: 'common.io',
        seller_description: 'common.io manager',
        seller_person_business_type: 2000,
        seller_inc: 0,
        seller_gender: 0,
        seller_registration_date: '01/01/2022',
        seller_bank_code: 54,
        seller_bank_branch: 123,
        seller_bank_account_number: Math.floor(Math.random() * (999999 - 100000) + 100000),
        seller_address_city: 'Tel aviv',
        seller_address_street: 'test',
        seller_address_street_number: 3,
        seller_address_country: 'IL',
        seller_social_id: "9999999999",
        seller_social_id_issued: '01/01/2020',
        seller_phone: `054${Math.floor(Math.random() * (9999999 - 1000000) + 1000000)}`,
        seller_birthdate: '01/01/2000'
    }
}