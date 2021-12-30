import { validate } from '../../../../util/validate';
import { createSellerRequestValidationSchema } from '../../../../shared/schemas/createSellerRequestValidationSchema';
import { getClientKey } from '../../../providers/payme/utils';
import { ISellerCreationRequest } from '../../../../shared/interfaces/payments/payme/ISellerCreationRequest';
import { paymePayOutProvider } from '../../../providers/payme/payOut'
import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../../../db/sellers';
import { userDb } from '../../../../users/database'

// added userId to be used as identifier for seller (if we'll want, atm we don't, but if we want multiple sellers for user just convert this to array or obj)
export const createSeller = async (seller: ISeller, userId: string): Promise<ISeller> => {
    // some in-house validation here maybe?

    // Put the seller in the DB, with status: 'pending'
    seller.status = 'pending'
    seller.lastError = ''
    seller = await sellerDb.add(seller)

    // create request to payme with all the seller details for their approval
    let user = await userDb.get(seller.userId)

    let sellerRequest: ISellerCreationRequest = {
        seller_id : seller.id,
        payme_client_key : await getClientKey(),
        seller_first_name : user.firstName,
        seller_last_name : user.lastName,
        seller_email : user.email,
        seller_site_url : 'common.io',
        seller_description : 'common.io manager',
        seller_person_business_type : 2000,
        seller_inc : 0,
        seller_gender : 0,  // 0 or 1
        seller_registration_date : '01/01/2022'  // must be DD/MM/YYYY formatted
        //seller_phone : string() 
        //seller_social_id : string() 
        //seller_birthdate : string()  // must be DD/MM/YYYY formatted
        //seller_social_id_issued : string()  // must be DD/MM/YYYY formatted
        //seller_bank_code : number() 
        //seller_bank_branch : number() 
        //seller_bank_account_number : number() 
        //seller_address_city : string() 
        //seller_address_street : string() 
        //seller_address_street_number : number() 
        //seller_address_country : string()  // probably always IL at the moment, should be in enum
    }
    
    await validate(sellerRequest, createSellerRequestValidationSchema);

    let res = await paymePayOutProvider.createSeller(sellerRequest)
    if (res?.status_code == 0 ) {
        seller.status = 'approved'
        seller.lastError = ''
        seller.paymeSellerId = res.seller_payme_id
        seller.secret = res.seller_payme_secret
        seller.publicKey = res.seller_public_key?.uuid        
    } else {
        seller.lastError = res.status_error_details
        seller.status = 'failed'
    }

    return seller;
};
