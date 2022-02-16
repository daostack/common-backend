import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import {
  createUser,
  updateUser,
  deleteUser,
} from './controllers';

const users = commonRouter();

users.post('/create', createUser);
users.put('/update', updateUser);
users.delete('/delete/:userID', deleteUser);

export const usersApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(users, {
    unauthenticatedRoutes: [
      '/users/create'
    ]
  }));
