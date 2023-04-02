import * as functions from 'firebase-functions';

import { commonApp } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';

import { commonRouter } from '../util';
import { createUser, updateUser, markAsDeleted, followFeedItem, getInbox } from './controllers';

const usersRouter = commonRouter();

usersRouter.post('/create', createUser);
usersRouter.post('/follow-feed-item', followFeedItem);
usersRouter.put('/update', updateUser);
usersRouter.put('/delete', markAsDeleted);
usersRouter.get('/inbox', getInbox);

export const usersApp = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(commonApp(usersRouter, {
    unauthenticatedRoutes: [
      '/create'
    ]
  }));
