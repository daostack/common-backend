import { createSellerRequestValidationSchema } from '../../../../shared/schemas/createSellerRequest';
import { getClientKey } from '../../../providers/payme/utils';
import { paymePayOutProvider } from '../../../providers/payme/payOut';
import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { SELLER_STATUSES } from '../../../../shared/enums/SELLER_STATUSES';
import { sellerDb } from '../../../db/sellers';
import { userDb } from '../../../../users/db';
import { CommonError, NotFoundError } from "../../../../util/errors";
import { uploadSellerFiles } from '../../../../payments/business/payme/payOut/uploadSellerFiles';
import { BankAccountDetailsDb } from '../../../../payments/db/bankAccountDetails';

export const createSeller = async (userId: string) => {
    const user = await userDb.get(userId, true);

    if (!user) throw new NotFoundError(userId, 'user');

    //getting a seller draft record
    const seller = await sellerDb.get({ userId }, false);
    if (!seller) throw new CommonError("Seller draft was not found", { userId })

    const bankAccountDetails = await BankAccountDetailsDb.get(userId);
    if (!bankAccountDetails) throw new CommonError("bankAccountDetails was not found", { userId })

    const sellerRequest = {
        seller_id: seller.id,
        payme_client_key: await getClientKey(),
        seller_first_name: bankAccountDetails?.firstName || user.firstName,
        seller_last_name: bankAccountDetails?.lastName || user.lastName,
        seller_email: bankAccountDetails?.email || user.email,
        seller_description: `Wallet`,
        seller_inc: 0,
        seller_gender: bankAccountDetails.gender,
        seller_bank_code: bankAccountDetails.bankCode,
        seller_bank_branch: bankAccountDetails.branchNumber,
        seller_bank_account_number: bankAccountDetails.accountNumber,
        seller_address_city: bankAccountDetails.city,
        seller_address_street: bankAccountDetails.streetAddress,
        seller_address_street_number: bankAccountDetails.streetNumber,
        seller_address_country: bankAccountDetails.country,
        seller_social_id: bankAccountDetails.socialId,
        seller_phone: bankAccountDetails.phoneNumber,
        seller_birthdate: bankAccountDetails.birthdate,
        seller_social_id_issued: bankAccountDetails.socialIdIssueDate
    };

    logger.notice(sellerRequest)

    logger.notice("Trying to create a seller (PayMe)", sellerRequest);

    const validatedSellerRequest = await createSellerRequestValidationSchema.validate(sellerRequest)

    let res;

    try {
        res = await paymePayOutProvider.createSeller(validatedSellerRequest);
    } catch (e) {
        const error = e as any

        logger.error("Could not create a seller (PayMe)", { error });
        res = error.data.response;
    }

    const sellerUpdate: Partial<ISeller> = { id: seller.id }
    if (res?.status_code == 0) {
        sellerUpdate.status = SELLER_STATUSES.PENDING;
        sellerUpdate.lastError = '';
        sellerUpdate.paymeSellerId = res.seller_payme_id;
    } else {
        sellerUpdate.lastError = res.status_error_details;
        sellerUpdate.status = SELLER_STATUSES.REJECTED;
    }

    const updatedSeller = await sellerDb.update(sellerUpdate, userId);

    if (sellerUpdate.status === SELLER_STATUSES.PENDING) {
        const res = await uploadSellerFiles(userId);

        if (res.status_code != '0') {
            throw new CommonError('seller was submitted successfully, but could not attach uploaded document files to PAYME. error: ' + res.status_error_code + ' ' + res.status_error_details, {});
        }

        logger.notice("docs uploaded succefully to payme", { userId })
    }

    return updatedSeller;
};
