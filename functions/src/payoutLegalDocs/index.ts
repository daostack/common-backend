import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { responseExecutor } from '../util/responseExecutor';
import { savePayoutLegalDocsInfo } from './business/savePayoutLegalDocsInfo';

const router = commonRouter();

router.post('/savePayoutLegalDocsInfo', async (req, res, next) => {
    await responseExecutor(
      async () => {
        return await savePayoutLegalDocsInfo(req.body);
      }, {
        req,
        res,
        next,
        successMessage: 'The payout legal documents info successfully saved!',
      });
});

export const payoutLegalDocsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(router));
