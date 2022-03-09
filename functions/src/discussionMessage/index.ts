import * as functions from 'firebase-functions';
import { commonApp, commonRouter } from '../util';
import { responseExecutor } from '../util/responseExecutor';
import { createDiscussionMessage } from './business';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';

const discussionMessages = commonRouter();

discussionMessages.post('/create', async (req, res, next) => (
  await responseExecutor(
    async () => {
      return await createDiscussionMessage({
        ...req.body,
        ownerId: req.user.uid
      });
    }, {
      req,
      res,
      next,
      successMessage: 'Discussion Message created successfully'
    })
));

export const discussionMessagesApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(discussionMessages));
