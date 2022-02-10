import * as functions from 'firebase-functions';
import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { getReportsArchive } from './controllers';

const router = commonRouter();

router.get('/', getReportsArchive);

export const reportsApp = functions
    .runWith({
        ...RUNTIME_OPTIONS, memory: '1GB'
    })
    .https
    .onRequest(commonApp(router));
