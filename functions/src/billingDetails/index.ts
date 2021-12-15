import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { billingDetailsRouter } from './routers/billingDetailsRouter';

const runtimeOptions = {
  timeoutSeconds: 60
};

const billingDetails = commonRouter();

billingDetails.use('/billingDetails', billingDetailsRouter);
export const billingDetailsApp = functions
  .runWith(runtimeOptions)
  .https.onRequest(commonApp(billingDetails, {
    unauthenticatedRoutes: [
      'billingDetails/create-billing-details'
    ]
  }));
