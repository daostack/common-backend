import * as functions from 'firebase-functions';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';
import { commonApp } from '../util';

import triggers from './triggers';

import { commonRouter } from '../util';
import {
  create,
  createSubcommon,
  leave,
  update,
  search,
  deactivate,
  immediateContribution,
  setSupportersFlow,
  markFeedObjectSeenForUser,
  acceptRules,
  getFeedItems
} from './controllers';

const commonsRouter = commonRouter();

commonsRouter.post('/mark-feed-object-seen-for-user', markFeedObjectSeenForUser);

commonsRouter.post('/create', create);

commonsRouter.get('/:commonId/feed-items', getFeedItems);

commonsRouter.post('/subcommon/create', createSubcommon);

commonsRouter.post('/update', update);

commonsRouter.get('/search', search);

commonsRouter.post('/deactivate', deactivate);

commonsRouter.post('/immediate-contribution', immediateContribution);

commonsRouter.post('/leave', leave);

commonsRouter.post('/set-supporters-flow', setSupportersFlow);

commonsRouter.post('/accept-rules', acceptRules);

export const commonsApp = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .https.onRequest(commonApp(commonsRouter));

export const commonsTriggers = triggers;
