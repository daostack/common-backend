import * as functions from 'firebase-functions';

import { commonApp, commonRouter, runTriggerMiddlewares } from '../util';
import { RUNTIME_OPTIONS } from '../shared/configs';
import { INotificationModel } from '../shared/interfaces';
import { processNotification } from './business';
import { sendEmail, markSeen } from './controllers';

const notifications = commonRouter();

notifications.post('/send-email', sendEmail);

notifications.post('/seen', markSeen);

const options = {
  unauthenticatedRoutes: [
    '/send-email'
  ]
}
export const notificationsApp = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .https.onRequest(commonApp(notifications, options));

  export const commonNotificationListener = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document("/notification/{id}")
  .onCreate(async (snap) =>
    runTriggerMiddlewares(async () => {
      return processNotification(snap.data() as INotificationModel);
    })
  );

