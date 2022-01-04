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


export const createSeller = async (userId: string): Promise<ISeller> => {

    let user = await userDb.get(userId)
    if (!user) throw new CommonError('could not find user.', {})
    let bank = await BankAccountDetailsDb.get(userId);
    if (!bank) throw new CommonError('could not find user bank account.', {})

    // Put the seller in the DB, with status: 'pending'
    let sellerDraft = {
        userId,
        paymeSellerId: '',
        status: 'draft',
        lastError: '',
    }
    let seller = await sellerDb.add(sellerDraft)

    let sellerRequest: ISellerCreationRequest = {
        seller_id: seller.id,
        payme_client_key: await getClientKey(),
        seller_first_name: user.firstName,
        seller_last_name: user.lastName,
        seller_email: user.email,
        seller_description: `Wallet`,
        seller_inc: 0,
        seller_person_business_type: 2000,
        seller_site_url: 'https://www.common.io',
        seller_gender: bank.gender,
        seller_registration_date: bank.businessRegistrationDate,
        seller_bank_code: bank.bankCode,
        seller_bank_branch: bank.branchNumber,
        seller_bank_account_number: bank.accountNumber,
        seller_address_city: bank.city,
        seller_address_street: bank.streetAddress,
        seller_address_street_number: bank.streetNumber,
        seller_address_country: bank.country,
        seller_social_id: bank.socialId,
        seller_social_id_issued: bank.socialIdIssueDate,
        seller_phone: bank.phoneNumber,
        seller_birthdate: bank.birthdate
    }

    logger.notice("Trying to create a seller (PayMe)...", sellerRequest)

    await validate(sellerRequest, createSellerRequestValidationSchema);

    let res;

    try {
        res = await paymePayOutProvider.createSeller(sellerRequest)
    } catch (e) {
        logger.error("Could not create a seller (PayMe)...", { e })
        res = e.data.response;
    }

    if (res?.status_code == 0) {
        seller.status = 'pending'
        seller.lastError = ''
        seller.paymeSellerId = res.seller_payme_id

    } else {
        seller.lastError = res.status_error_details
        seller.status = 'failed'
    }

    await sellerDb.update(seller);

    if (seller.status == 'pending') {
        let res = await uploadSellerFiles(seller)
        if (res.status_code != '0') {
            throw new CommonError('seller was submitted successfully, but could not attach uploaded document files to PAYME. error: ' + res.status_error_code + ' ' + res.status_error_details, {})
        }
    }

    return seller;
};
