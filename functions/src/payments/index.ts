import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { paymeRouter, payOutDocsRouter, bankAccountDetailsRouter } from './routers';
import { checkPendingSellerStatus } from './crons/checkPendingSellerStatus';
const payments = commonRouter();

import * as crons from './crons';

payments.use('/payme', paymeRouter)
payments.use('/payout-docs', payOutDocsRouter);
payments.use('/bank-account-details', bankAccountDetailsRouter);

// curl http://localhost:5003/common-dev-dea4e/us-central1/payments/test  -H 'Content-Type:application/json' -H 'authorization: {"uid":"user"}' -d '{}'
payments.post('/test', checkPendingSellerStatus)

export const paymentsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(payments, {
    unauthenticatedRoutes: [
      '/payme/payin/update-buyer-token-status',
      '/payme/payin/update-payment-status',
      '/payme/listener'
    ]
  }));

export const paymentsCrons = crons;
