import { responseExecutor } from '../../../../util/responseExecutor';
import { CommonError } from '../../../../util/errors';
import { sellerDb } from '../../../../payments/db/sellers';
import { createEvent } from '../../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../../shared/enums/EVENT_TYPES';
import { NextFunction, Request, Response } from 'express';
import { SELLER_STATUSES } from '../../../../shared/enums/SELLER_STATUSES';

enum NOTIFY_TYPE {
  SALE_COMPLETE = 'sale-complete',
  SELLER_UPDATE = 'seller-update',
}

export const paymeListener = async (req: Request, res: Response, next: NextFunction) => {
  await responseExecutor(
    async () => {

      const {
        notify_type,
        seller_id,
        status_error_code,
        status_error_details,
        status_code,
        seller_payme_id,
        seller_approved } = req.body;

      if (notify_type !== NOTIFY_TYPE.SELLER_UPDATE) {
        logger.notice(`An event that is not ${NOTIFY_TYPE.SELLER_UPDATE} was recieved.`, { event: req.body })
        return
      }

      let err = ''

      // check if we get seller_id in the payload
      if (!err && notify_type !== NOTIFY_TYPE.SELLER_UPDATE) {
        err = `not a ${NOTIFY_TYPE.SELLER_UPDATE} event`
      }

      // check if we get seller_id in the payload
      if (!err && !seller_id) {
        err = "must provide seller_id"
      }

      // fetch the existing seller from our db
      const seller = await sellerDb.get({ sellerId: seller_id })

      // throw error if cannot find the seller on our db
      if (!err && !seller) {
        err = `payme updated a seller id ${seller_id} that was not found in our db`
      }

      // if they return some error, update seller on db, and throw error
      if (!err && status_code != '0') {
        err = `payme updated seller ${seller_id} with an error: ${status_error_code} ${status_error_details}`
        const sellerUpdate = {
          id: seller.id,
          status: SELLER_STATUSES.PENDING,
          lastError: err
        }
        sellerDb.update(sellerUpdate, seller.userId);
      }

      if (err) {
        throw new CommonError("An error occured in PayMe listener!", { err, reqBody: req.body });

      } else {
        const sellerUpdate = {
          id: seller.id,
          paymeSellerId: seller_payme_id,
          status: seller_approved ? SELLER_STATUSES.APPROVED : SELLER_STATUSES.PENDING,
          lastError: ''
        }
        sellerDb.update(sellerUpdate, seller.userId)

        logger.notice("Seller updated succesfully", { userId: seller.userId, reqBody: req.body, seller: sellerUpdate });

        if (sellerUpdate.status === SELLER_STATUSES.APPROVED) {

          await createEvent({
            objectId: seller.id,
            type: EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED
          });
        }
      }

    }, {
    req,
    res,
    next,
    successMessage: 'payme initiated update received.',
  });
};
