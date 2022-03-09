import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { responseExecutor } from '../util/responseExecutor';
import { updateDiscussion } from './business';
import { createDiscussion } from './business';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';

const discussions = commonRouter();

discussions.post('/update', async (req, res, next) => (
  await responseExecutor(
    async () => {
      return await updateDiscussion({
        ...req.body,
        userId: req.user.uid
      });
    }, {
      req,
      res,
      next,
      successMessage: 'Discussion updated successfully'
    })
));

discussions.post('/create', async (req, res, next) => (
  await responseExecutor(
    async () => {
      return await createDiscussion({
        ...req.body,
        ownerId: req.user.uid
      });
    }, {
      req,
      res,
      next,
      successMessage: 'Discussion created successfully'
    })
));

export const discussionApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(discussions));
