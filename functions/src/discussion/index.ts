import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';

import triggers from './triggers';

import { commonApp, commonRouter } from '../util';

import {
  createDiscussion,
  createDiscussionMessage,
  updateDiscussionMessage,
  deleteDiscussionMessage,
  updateVisibility
} from './controllers';

const discussions = commonRouter();

discussions.post('/create', createDiscussion);

discussions.patch('/visibility', updateVisibility);

discussions.post('/message', createDiscussionMessage);

discussions.patch('/message', updateDiscussionMessage);

discussions.delete('/message', deleteDiscussionMessage);

export const discussionApp = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(commonApp(discussions));

export const discussionTriggers = triggers;
