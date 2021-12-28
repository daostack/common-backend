import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { ISellerCreationRequest } from '../../../../shared/interfaces/payments/payme/ISellerCreationRequest';

import { validate } from '../../../../util/validate';
import { getClientKey } from '../../../providers/payme/utils';
import { sellerDb } from '../../../db/sellers';
import { createSellerRequest } from './createSellerRequest'

export const createSeller = async (seller: ISeller): Promise<ISeller> => {
    // some in-house validation here maybe?

    // Put the seller in the DB, with status: 'pending'
    seller.status = 'pending'
    seller.lastError = ''
    seller = await sellerDb.add(seller)

    // Fire request to payme with all the seller details to their approval
    // change "id" to "seller_id", and remove "status", "lastError"
    let req = JSON.parse(JSON.stringify(seller)) // clone
    delete req.id
    delete req.status
    delete req.lastError
    delete req.userId
    req.payme_client_key = await getClientKey()
    let sellerRequest : ISellerCreationRequest = req
    let res = await createSellerRequest(sellerRequest)

    // if success, change status to "approved"

    // if error - populate "lastError" with res.status_error_details

    return seller;
};
