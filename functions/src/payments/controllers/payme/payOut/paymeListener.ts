import { responseExecutor } from '../../../../util/responseExecutor';
import { CommonError, UnauthorizedError } from '../../../../util/errors';
import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../../../../payments/db/sellers';
import { createEvent } from '../../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../../shared/enums/EVENT_TYPES';
import { md5Verification } from '../../../../payments/providers/payme/utils';


export const paymeListener = async (req, res, next) => {
  await responseExecutor(
    async () => {

      const { payme_signature, payme_transaction_id, payme_sale_id } = req.body;

      if (!await md5Verification(payme_signature, payme_transaction_id, payme_sale_id)) {
        logger.error(`[paymeListener] md5 verification failed, discarding update`, req.body);
        throw new UnauthorizedError()
      };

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
      let seller = await sellerDb.get({ sellerId: req.body?.seller_id })

      // throw error if cannot find the seller on our db
      if (!err && !seller) {
        err = 'payme updated a seller id ' + req.body?.seller_id + ' that was not found in our db'
      }

      // if they return some error, update seller on db, and throw error
      if (!err && req.body?.status_code != '0') {
        err = 'payme updated seller ' + req.body?.seller_id + ' with an error: ' + req.body?.status_error_code + ' ' + req.body?.status_error_details
        let sellerUpdate: Partial<ISeller> = {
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
        let sellerUpdate: Partial<ISeller> = {
          id: seller.id,
          paymeSellerId: req.body?.seller_payme_id,
          status: req.body?.seller_approved ? 'approved' : 'pending',
          lastError: ''
        }
        sellerDb.update(sellerUpdate, seller.userId)

        logger.notice("Seller updated succesfully", { userId: seller.userId, reqBody: req.body, seller: sellerUpdate });

        await createEvent({
          objectId: seller.id,
          type: EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED
        });

        return { message: "seller approved" }
      }

    }, {
    req,
    res,
    next,
    successMessage: 'payme initiated update received.',
  });
};
