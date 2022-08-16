import * as functions from 'firebase-functions';
import { commonApp, commonRouter } from '../util';
import { responseExecutor } from '../util/responseExecutor';
import { createDiscussionMessage } from './business';
import { updateDiscussionMessage } from './business';
import { deleteDiscussionMessage } from './business';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { createDiscussionMessageDataValidationScheme } from '../shared/schemas/createDiscussionMessage';

const discussionMessages = commonRouter();

discussionMessages.post('/create', async (req, res, next) => (
  await responseExecutor(
    async () => {

      const validated = await createDiscussionMessageDataValidationScheme.validate({
        ...req.body,
        ownerId: req.user.uid
      });

      return await createDiscussionMessage(validated);
    }, {
    req,
    res,
    next,
    successMessage: 'Discussion Message created successfully'
  })
));

discussionMessages.post('/update', async (req, res, next) => (
  await responseExecutor(
    async () => {
      let payload = JSON.parse(JSON.stringify(req.body)) // clone with nested data
      const id = payload.id
      delete payload.id
      return await updateDiscussionMessage(
        id, {
        ...payload,
        ownerId: req.user.uid
      });
    }, {
    req,
    res,
    next,
    successMessage: 'Discussion Message updated successfully'
  })
));

discussionMessages.post('/delete', async (req, res, next) => (
  await responseExecutor(
    async () => {
      return await deleteDiscussionMessage(
        req.body.id,
        req.user.uid
      );
    }, {
    req,
    res,
    next,
    successMessage: 'Discussion Message deleted successfully'
  })
));

export const discussionMessagesApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(discussionMessages));
