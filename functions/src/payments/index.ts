import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { payInRouter } from './providers/payme/payIn';

const runtimeOptions = {
  timeoutSeconds: 60
};

const payments = commonRouter();

payments.use('/payin', payInRouter);

export const paymentsApp = functions
  .runWith(runtimeOptions)
  .https.onRequest(commonApp(payments, {
    unauthenticatedRoutes: [
      '/payin/create-payment-page',
      '/payin/update-payment-status'
    ]
  }));
