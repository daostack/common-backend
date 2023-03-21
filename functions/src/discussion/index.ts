import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';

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

export const discussionApp = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .https.onRequest(commonApp(discussions));
