import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { createUser } from './controllers';

const users = commonRouter();

users.post('/create', createUser);

export const usersApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(users));
