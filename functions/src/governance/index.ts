import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { governanceRouter } from './routers';

const governance = commonRouter();

governance.use('/', governanceRouter)

export const governanceApp = functions
    .runWith(RUNTIME_OPTIONS)
    .https.onRequest(commonApp(governance));
