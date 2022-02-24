import * as functions from 'firebase-functions';

import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { commonApp, commonRouter } from '../util';
import { responseExecutor } from '../util/responseExecutor';

import { createPayoutLog } from './business';

const router = commonRouter();

router.post('/create', async (req, res, next) => {
  await responseExecutor(
    async () => {
      return await createPayoutLog({
        ...req.body,
        userId: req.user.uid
      });
    }, {
      req,
      res,
      next,
      successMessage: 'PayoutLog created successfully'
    });
});

export const commonsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(router));
