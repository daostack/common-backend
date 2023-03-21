import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';

import { create, updateRules, update, addCommonMembersToProject } from './controllers';


export const governanceRouter = commonRouter();

governanceRouter.post('/create', create);

governanceRouter.post('/updateRules', updateRules);

governanceRouter.post('/update', update);

governanceRouter.post('/addCommonMembersToProject', addCommonMembersToProject);

export const governanceApp = functions.region(...regions).runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR }).https.onRequest(commonApp(governanceRouter));
