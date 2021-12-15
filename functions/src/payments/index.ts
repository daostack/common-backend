import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { payInRouter } from './routers/payme/payInRouter';

const runtimeOptions = {
  timeoutSeconds: 540
};

const payments = commonRouter();

payments.use('/payme/payin', payInRouter);
// payments.use('/payme/payout', payOutRouter);

export const paymentsApp = functions
  .runWith(runtimeOptions)
  .https.onRequest(commonApp(payments, {
    unauthenticatedRoutes: [
      '/payme/payin/create-charge-payment-page',
      '/payme/payin/update-payment-status',
      '/payme/payin/create-buyer-token-page'
    ]
  }));
