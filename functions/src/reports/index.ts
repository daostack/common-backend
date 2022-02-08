import * as functions from 'firebase-functions';
import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs/RUNTIME_OPTIONS';
import { getReportByType } from './controllers';

const router = commonRouter();

router.post('/get-report', getReportByType);

export const reportsApp = functions
    .runWith(RUNTIME_OPTIONS)
    .https
    .onRequest(
        commonApp(
            router,
            {
                unauthenticatedRoutes: ['/get-report']
            }
        )
    );
