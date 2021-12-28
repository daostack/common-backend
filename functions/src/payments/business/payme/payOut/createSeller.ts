import { validate } from '../../../../util/validate';
import { createSellerRequestValidationSchema } from '../../../../shared/schemas/createSellerRequestValidationSchema';
import { getClientKey } from '../../../providers/payme/utils';
import { ISellerCreationRequest } from '../../../../shared/interfaces/payments/payme/ISellerCreationRequest';
import { paymePayOutProvider } from '../../../providers/payme/payOut'
import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../../../db/sellers';

// added userId to be used as identifier for seller (if we'll want, atm we don't, but if we want multiple sellers for user just convert this to array or obj)
export const createSeller = async (seller: ISeller, userId: string): Promise<ISeller> => {
    // some in-house validation here maybe?

    // Put the seller in the DB, with status: 'pending'
    seller.status = 'pending'
    seller.lastError = ''
    seller = await sellerDb.add(seller, userId)

    // Fire request to payme with all the seller details to their approval
    // change "id" to "seller_id", and remove "status", "lastError"
    let req = JSON.parse(JSON.stringify(seller)) // clone
    delete req.id
    delete req.status
    delete req.lastError
    delete req.userId
    req.payme_client_key = await getClientKey()
    let sellerRequest: ISellerCreationRequest = req

    await validate(req, createSellerRequestValidationSchema);

    let response = await paymePayOutProvider.createSeller(sellerRequest)

    // if success, change status to "approved"

    // if error - populate "lastError" with res.status_error_details

    return seller;
};
