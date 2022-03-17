import * as functions from 'firebase-functions';

import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { commonApp } from '../util';
import router from './routers';
import triggers from './triggers';

export const commonsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(router));

export const commonsTriggers = triggers;
