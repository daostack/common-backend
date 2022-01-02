import { responseExecutor } from '../../../../util/responseExecutor';
import { CommonError } from '../../../../util/errors';
import { ISeller } from '../../../../shared/interfaces/payments/payme/ISeller';
import { sellerDb } from '../../../../payments/db/sellers';

// curl -H 'authorization: {"uid":"1"}' http://localhost:5003/common-dev-dea4e/us-central1/payments/payme/payout/payme-listener -d 'seller_id=123&status_code=1&notify_type=seller-update'

export const paymeListener = async (req, res, next) => {

    await responseExecutor(
      async () => {

        let err = ''

        // ignore newly created sellers. we're waiting for their approval on docs and details
        if ( !err && req.body?.notify_type != 'seller-update' ) {
          err = "we are only processing seller-update notifications"
        }

        // check if we get seller_id in the payload
        if ( !err && !req.body?.seller_id ) {
          err = "must provide seller_id" 
        }

        // fetch the existing seller from our db
        let seller = await sellerDb.get(req.body?.seller_id)

        // throw error if cannot find the seller on our db
        if ( !err && !seller) {
          err = 'payme updated a seller id ' + req.body?.seller_id + ' that was not found in our db'
        }

        // if they return some error, update seller on db, and throw error
        if ( !err && req.body?.status_code != '0') {
          err = 'payme updated seller ' + req.body?.seller_id + ' with an error: ' + req.body?.status_error_code + ' ' + req.body?.status_error_details
          let sellerUpdate : Partial<ISeller> = {
             id: seller.id,
             status: 'pending',
             lastError: err
          }
          sellerDb.update(sellerUpdate)
        }

        // throw the error
        if ( err ) {
          logger.error(err, {});
          throw new CommonError(err, {});

        // if all is good, and this is a update, we assume the seller was approved.
        // changes status to 'approved' and save the payme-seller-id
        } else {
          let sellerUpdate : Partial<ISeller> = {
            id: seller.id,
            paymeSellerId: req.body?.seller_payme_id,
            status: 'approved',
            lastError: ''
          }
          sellerDb.update(sellerUpdate)
          return { message: "seller approved" }
        }

      }, {
        req,
        res,
        next,
        successMessage: 'payme initiated update received.',
      });
};
