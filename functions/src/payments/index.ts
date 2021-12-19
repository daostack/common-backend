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
      '/payme/payin/update-buyer-token-status',
      '/payme/payout/unlink-legal-docs',
    ]
  }));
