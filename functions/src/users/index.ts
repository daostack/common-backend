import * as functions from 'firebase-functions';

import { commonApp } from '../util';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';

import { commonRouter } from '../util';
import { createUser, updateUser, markAsDeleted } from './controllers';

const usersRouter = commonRouter();

usersRouter.post('/create', createUser);
usersRouter.put('/update', updateUser);
usersRouter.put('/delete', markAsDeleted);

export const usersApp = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .https.onRequest(commonApp(usersRouter, {
    unauthenticatedRoutes: [
      '/create'
    ]
  }));
