import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';

import { create, action } from './controllers';


export const governanceRouter = commonRouter();

governanceRouter.post('/create', create);

governanceRouter.post('/action', action);

export const governanceApp = functions.runWith(RUNTIME_OPTIONS).https.onRequest(commonApp(governanceRouter));
