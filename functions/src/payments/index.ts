import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { payInRouter, payOutRouter, billingDetailsRouter } from './routers';

const payments = commonRouter();

// PayMe provider
payments.use('/payme/payin', payInRouter);
payments.use('/payme/payout', payOutRouter);

payments.use('/billing-details', billingDetailsRouter);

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

      '/billing-details/add',
      '/billing-details/create',
      '/billing-details/delete',
      '/billing-details/update',
    ]
  }));
