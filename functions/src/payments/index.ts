import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { payInRouter, payOutRouter } from './routers/payme';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';

const payments = commonRouter();

// PayMe provider
payments.use('/payme/payin', payInRouter);
payments.use('/payme/payout', payOutRouter);

export const paymentsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(payments, {
    unauthenticatedRoutes: [
      '/payme/payin/create-charge-payment-page',
      '/payme/payin/update-payment-status',
      '/payme/payin/create-buyer-token-page',

      '/payme/payout/unlink-legal-docs', //this shouldn't be removed from the list (after testing)
      '/payme/payout/save-payout-legals-info',
      '/payme/payout/has-legal-docs',
      '/payme/payout/save-user-legals-info',
    ]
  }));
