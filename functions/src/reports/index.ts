import * as functions from 'firebase-functions';

import { commonApp } from '../util';
import { RUNTIME_OPTIONS, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';

import { commonRouter } from '../util';
import { getReportsArchive } from './controllers/getReportsArchive';

const reportsRouter = commonRouter();

reportsRouter.get('/', getReportsArchive);

export const reportsApp = functions
    .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR, memory: '1GB' })
    .https.onRequest(commonApp(reportsRouter, { unauthenticatedRoutes: ['/'] }));
