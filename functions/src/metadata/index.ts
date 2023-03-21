import * as functions from 'firebase-functions';

import { env } from '../shared/configs/env';
import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';
import { ENVIRONMENTS } from '../shared/enums/ENVIRONMENTS';
import { helper } from './helper'
import { addCommonUsers } from './addCommonUsers'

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


if (env.environment === ENVIRONMENTS.DEV || ENVIRONMENTS.LOCAL || ENVIRONMENTS.STAGING) {
  metadataRouter.post('/helper', helper)
  metadataRouter.post('/add-common-users', addCommonUsers)
}

export const metadataApp = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .https.onRequest(commonApp(metadataRouter, {
    unauthenticatedRoutes: [
      '/app',
      '/headers',
      '/addJoinedAt',
      '/helper',
      '/add-common-users'
    ]
  }));
