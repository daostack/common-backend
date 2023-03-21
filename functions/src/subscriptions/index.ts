import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';
import { cancel, update } from './controllers'

const router = commonRouter();

router.post('/cancel', cancel)

router.post('/update', update)


export const subscriptionsApp = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .https.onRequest(commonApp(router));
