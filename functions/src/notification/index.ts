import * as functions from 'firebase-functions';

import { commonApp, commonRouter } from '../util';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';
import { INotificationModel } from '../shared/interfaces/INotificationModel';
import { processNotification } from './business';
import { sendEmail } from './controllers';
import { markSeen } from './controllers';

const notifications = commonRouter();

notifications.post('/send-email', sendEmail);

notifications.post('/seen', markSeen);

const options = {
  unauthenticatedRoutes: [
    '/send-email'
  ]
}
export const notificationsApp = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .https.onRequest(commonApp(notifications, options));

export const commonNotificationListener = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .firestore
  .document('/notification/{id}')
  .onCreate(async (snap) => {
    return processNotification(snap.data() as INotificationModel);
  });

