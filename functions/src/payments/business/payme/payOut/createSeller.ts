import { validate } from '../../../../util/validate';
import { createSellerRequestValidationSchema } from '../../../../shared/schemas/createSellerRequestValidationSchema';
import { getClientKey } from '../../../providers/payme/utils';
import { ISellerCreationRequest } from '../../../../shared/interfaces/payments/payme/ISellerCreationRequest';
import { paymePayOutProvider } from '../../../providers/payme/payOut'
import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../../../db/sellers';
import { userDb } from '../../../../users/database'
import { BankAccountDetailsDb } from '../../../../payments/db/bankAccountDetails';
import { CommonError } from "../../../../util/errors";
import { uploadSellerFiles } from '../../../../payments/business/payme/payOut/uploadSellerFiles';

export const createSeller = async (seller: ISeller, userId: string): Promise<ISeller> => {

    // Put the seller in the DB, with status: 'pending'
    seller.status = 'draft'
    seller.lastError = ''
    seller = await sellerDb.add(seller)
    
    // create request to payme with all the seller details for their approval
    let user = await userDb.get(seller.userId)
    if (!user?.id) throw new CommonError('could not find user.', {})
    let bank = await BankAccountDetailsDb.get(seller.userId);
    if (!bank?.billingDetails) throw new CommonError('could not find billing details.', {})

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
        seller_gender : 0,
        seller_registration_date : '01/01/2022',
        seller_bank_code : bank.bankCode,
        seller_bank_branch : bank.branchNumber, 
        seller_bank_account_number : bank.accountNumber,
        seller_address_city : bank.billingDetails.city,
        seller_address_street : bank.billingDetails.line1,
        seller_address_street_number : bank.billingDetails.line2,
        seller_address_country : bank.billingDetails.country,
        seller_social_id : bank.billingDetails.socialId,
        seller_social_id_issued : '01/01/2020',
        seller_phone : '',
        seller_birthdate : '01/01/2000'
    }
    
    await validate(sellerRequest, createSellerRequestValidationSchema);

    let res = await paymePayOutProvider.createSeller(sellerRequest)
    if (res?.status_code == 0 ) {
        seller.status = 'pending'
        seller.lastError = ''
        seller.paymeSellerId = res.seller_payme_id
        seller.secret = res.seller_payme_secret
        seller.publicKey = res.seller_public_key?.uuid        

    } else {
        seller.lastError = res.status_error_details
        seller.status = 'failed'
        throw new CommonError('PAYME seller creation failed.', {})
    }

    // if succeeded, attach the uploaded seller documents
    if ( seller.status == 'pending' ) {
        let res = await uploadSellerFiles(seller)
        if ( res.status_code != '0' ) {
            throw new CommonError('seller was submitted successfully, but could not attach uploaded document files to PAYME. error: ' + res.status_error_code + ' ' + res.status_error_details, {})
        }
    }

    return seller;
};
