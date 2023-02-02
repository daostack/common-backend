import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';

import { commonApp, commonRouter } from '../util';

import {
  createDiscussion,
  updateDiscussion,
  createDiscussionMessage,
  updateDiscussionMessage,
  deleteDiscussionMessage,
  updateVisibility
} from './controllers';

const discussions = commonRouter();

discussions.patch('/update', updateDiscussion);

discussions.post('/create', createDiscussion);

discussions.patch('/visibility', updateVisibility);

discussions.post('/message', createDiscussionMessage);

discussions.patch('/message', updateDiscussionMessage);

discussions.delete('/message', deleteDiscussionMessage);

export const discussionApp = functions
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .https.onRequest(commonApp(discussions));
