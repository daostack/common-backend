import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { payInRouter } from './routers/payme/payInRouter';

const runtimeOptions = {
  timeoutSeconds: 60
};

const payments = commonRouter();

payments.use('/payme/payin', payInRouter);
// payments.use('/payme/payout', payOutRouter);

export const paymentsApp = functions
  .runWith(runtimeOptions)
  .https.onRequest(commonApp(payments, {
    unauthenticatedRoutes: [
      'payments/payme/payin/create-payment-page',
      'payments/payme/payin/update-payment-status'
    ]
  }));
