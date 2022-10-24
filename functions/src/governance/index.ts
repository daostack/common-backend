import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';

import { create, updateRules } from './controllers';


export const governanceRouter = commonRouter();

governanceRouter.post('/create', create);

governanceRouter.post('/updateRules', updateRules);

export const governanceApp = functions.runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).https.onRequest(commonApp(governanceRouter));
