import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { getDmUsers } from './controllers';

const directMessagesRouter = commonRouter();

directMessagesRouter.get('/users', getDmUsers);

export const directMessagesApp = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(commonApp(directMessagesRouter, {
    unauthenticatedRoutes: []
  }));
