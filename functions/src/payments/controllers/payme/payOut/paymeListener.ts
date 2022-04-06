import { responseExecutor } from '../../../../util/responseExecutor';
import { CommonError } from '../../../../util/errors';
import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../../../../payments/db/sellers';
import { createEvent } from '../../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../../shared/enums/EVENT_TYPES';
import { NextFunction, Request, Response } from 'express';

export const paymeListener = async (req: Request, res: Response, next: NextFunction) => {
  await responseExecutor(
    async () => {

      if (req.body?.notify_type === 'sale-complete') {
        return;
      }

      let err = ''

      // check if we get seller_id in the payload
      if (!err && req.body?.notify_type !== "seller-update") {
        err = "not a `seller-update` event"
      }

      // check if we get seller_id in the payload
      if (!err && !req.body?.seller_id) {
        err = "must provide seller_id"
      }

      // fetch the existing seller from our db
      const seller = await sellerDb.get({ sellerId: req.body?.seller_id })

      // throw error if cannot find the seller on our db
      if (!err && !seller) {
        err = 'payme updated a seller id ' + req.body?.seller_id + ' that was not found in our db'
      }

      // if they return some error, update seller on db, and throw error
      if (!err && req.body?.status_code != '0') {
        err = 'payme updated seller ' + req.body?.seller_id + ' with an error: ' + req.body?.status_error_code + ' ' + req.body?.status_error_details
        const sellerUpdate: Partial<ISeller> = {
          id: seller.id,
          status: 'pending',
          lastError: err
        }
        sellerDb.update(sellerUpdate, seller.userId);
      }

      if (err) {
        logger.error("An error occured in PayMe listener!", { err, reqBody: req.body });
        throw new CommonError(err, {});

      } else {
        const sellerUpdate: Partial<ISeller> = {
          id: seller.id,
          paymeSellerId: req.body?.seller_payme_id,
          status: Number(req?.body?.seller_approved) ? 'approved' : 'pending',
          lastError: ''
        }
        sellerDb.update(sellerUpdate, seller.userId)

        logger.notice("Seller updated succesfully", { userId: seller.userId, reqBody: req.body, seller: sellerUpdate });

        if (sellerUpdate.status === 'approved') {

          await createEvent({
            objectId: seller.id,
            type: EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED
          });

          return { message: "seller approved" }
        }

        return { message: "Seller pending" }
      }

    }, {
    req,
    res,
    next,
    successMessage: 'payme initiated update received.',
  });
};
