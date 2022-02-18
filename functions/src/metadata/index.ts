import * as functions from 'firebase-functions';

import { env } from '../shared/configs/env';
import { commonApp, commonRouter } from '../util';
import { addJoinedAtDateToAllCommonMembers } from '../util/scripts/addJoinedAtDate';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';

const metadataRouter = commonRouter();

metadataRouter.get('/app', (_req, res) => {
  res
    .status(200)
    .send({
      currentVersion: env.metadata.app.currentVersion || '0.1', // Add really small version if something goes bad so the app does not lock out users
      oldestSupportedVersion: env.metadata.app.currentVersion || '0.1'
    });
});

metadataRouter.get('/headers', async (req, res) => {
  res.send(req.ipAddress);
});

metadataRouter.get('/addJoinedAt', async (_req, res) => {
  await addJoinedAtDateToAllCommonMembers();

  res
    .status(200)
    .send('done!');
});

export const metadataApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(metadataRouter, {
    unauthenticatedRoutes: [
      '/app',
      '/headers',
      '/addJoinedAt'
    ]
  }));
