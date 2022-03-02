import * as functions from 'firebase-functions';

import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { commonApp, commonRouter } from '../util';

const router = commonRouter();

export const commonsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(router));
