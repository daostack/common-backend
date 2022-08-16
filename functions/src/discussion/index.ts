import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';

import { commonApp, commonRouter } from '../util';

import {
  createDiscussion,
  createDiscussionMessage,
  updateDiscussionMessage,
  deleteDiscussionMessage
} from './controllers';

const discussions = commonRouter();

discussions.post('/create', createDiscussion);

discussions.post('/message/create', createDiscussionMessage);

discussions.patch('/message/update', updateDiscussionMessage);

discussions.delete('/message/delete', deleteDiscussionMessage);

export const discussionApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(discussions));
