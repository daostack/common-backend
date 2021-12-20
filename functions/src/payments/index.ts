import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { payInRouter, billingDetailsRouter, bankAccountDetailsRouter } from './routers';

const runtimeOptions = {
  timeoutSeconds: 120
};

const payments = commonRouter();

payments.use('/payme/payin', payInRouter);
payments.use('/billing-details', billingDetailsRouter);
payments.use('/bank-account-details', bankAccountDetailsRouter);
// payments.use('/payme/payout', payOutRouter);

export const paymentsApp = functions
  .runWith(runtimeOptions)
  .https.onRequest(commonApp(payments, {
    unauthenticatedRoutes: ['/payme/payin/update-buyer-token-status']
  }));
