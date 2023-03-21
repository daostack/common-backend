import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';
import { paymeRouter, payOutDocsRouter, bankAccountDetailsRouter } from './routers';
const payments = commonRouter();

import * as crons from './crons';

payments.use('/payme', paymeRouter)
payments.use('/payout-docs', payOutDocsRouter);
payments.use('/bank-account-details', bankAccountDetailsRouter);

export const paymentsApp = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .https.onRequest(commonApp(payments, {
    unauthenticatedRoutes: [
      '/payme/payin/update-buyer-token-status',
      '/payme/payin/update-payment-status',
      '/payme/listener'
    ]
  }));

export const paymentsCrons = crons;
