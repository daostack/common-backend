import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { payInRouter, billingDetailsRouter } from './routers';

const runtimeOptions = {
  timeoutSeconds: 120
};

const payments = commonRouter();

payments.use('/payme/payin', payInRouter);
payments.use('/billing-details', billingDetailsRouter);
// payments.use('/payme/payout', payOutRouter);

export const paymentsApp = functions
  .runWith(runtimeOptions)
  .https.onRequest(commonApp(payments, {
    unauthenticatedRoutes: [
      '/payme/payin/create-charge-payment-page',
      '/payme/payin/update-payment-status',
      '/payme/payin/create-buyer-token-page',
      '/billing-details/add',
      '/billing-details/create',
      '/billing-details/delete',
      '/billing-details/update',
    ]
  }));
