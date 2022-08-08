import * as functions from 'firebase-functions';

import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { commonApp } from '../util';
import triggers from './triggers';

import { commonRouter } from '../util';
import { env } from '../shared/configs/env';
import { ENVIRONMENTS } from '../shared/enums/ENVIRONMENTS';
import { create, deleteCommon, leave, update, search, deactivate, immediateContribution, addFounderToCommonMembers } from './controllers';

const commonsRouter = commonRouter();

commonsRouter.post('/create', create);

if (env.environment === ENVIRONMENTS.STAGING || env.environment === ENVIRONMENTS.DEV) {
  commonsRouter.delete('/delete', deleteCommon);
}

commonsRouter.post('/update', update);

commonsRouter.get('/search', search);

commonsRouter.post('/deactivate', deactivate);

commonsRouter.post('/immediate-contribution', immediateContribution);

commonsRouter.post('/add-founder-to-members', addFounderToCommonMembers)

commonsRouter.post('/leave', leave);


export const commonsApp = functions
  .runWith(RUNTIME_OPTIONS)
  .https.onRequest(commonApp(commonsRouter));

export const commonsTriggers = triggers;
