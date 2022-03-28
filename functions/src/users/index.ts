import * as functions from 'firebase-functions';

import { commonApp } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';

import { usersRouter } from './routers'

export const usersApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(usersRouter, {
    unauthenticatedRoutes: [
      '/create'
    ]
  }));
