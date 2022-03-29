import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { routerCancel, routerRevoke } from './routers'

const router = commonRouter();
router.use('/', routerCancel)
router.use('/', routerRevoke);

export const subscriptionsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(router, {
    unauthenticatedRoutes: [
      '/subscription/revoke',
      '/subscription/charge'
    ]
  }));
