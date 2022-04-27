import * as functions from 'firebase-functions';

import { commonApp } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';

import { commonRouter } from '../util';
import { createUser, updateUser } from './controllers';

const usersRouter = commonRouter();

usersRouter.post('/create', createUser);
usersRouter.put('/update', updateUser);

export const usersApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(usersRouter, {
    unauthenticatedRoutes: [
      '/create'
    ]
  }));
