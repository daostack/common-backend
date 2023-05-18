import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';


import { commonApp, commonRouter } from '../util';

import {
  createDiscussion,
  createDiscussionMessage,
  updateDiscussionMessage,
  deleteDiscussionMessage,
  updateVisibility,
  deleteDiscussionController
} from './controllers';
import { editDiscussionController } from './controllers/discussion/edit';

const discussions = commonRouter();

discussions.post('/create', createDiscussion);

discussions.patch('/edit', editDiscussionController);

discussions.delete('/delete/:discussionId', deleteDiscussionController);

discussions.patch('/visibility', updateVisibility);

discussions.post('/message', createDiscussionMessage);

discussions.patch('/message', updateDiscussionMessage);

discussions.delete('/message', deleteDiscussionMessage);

export const discussionApp = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(commonApp(discussions));
