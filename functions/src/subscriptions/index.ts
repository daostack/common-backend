import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { ENVIRONMENTS } from '../shared/enums/ENVIRONMENTS';
import { env } from '../shared/configs/env';
import { cancel, revoke, update } from './controllers'

const router = commonRouter();

router.post('/cancel', cancel)

router.post('/update', update)

if (env.environment !== ENVIRONMENTS.PRODUCTION) {
  router.get('/subscription/revoke', revoke);
}

export const subscriptionsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(router));
