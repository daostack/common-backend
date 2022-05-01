const admin = require('firebase-admin');
const db = admin.firestore();

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { responseExecutor } from '../../util/responseExecutor';
import { markSeen as markSeenDb  } from '../business/markSeen';
import { INotificationModel } from '../../shared/interfaces/INotificationModel';
import { CommonError } from '../../util/errors';

export const markSeen = async (req, res, next) => {

    await responseExecutor(
        async () => {

          if ( !req.body?.id ) {
            throw new CommonError('Must specify notification id', { userId: req.user.uid, notificationId: req.body.id } );
          }

          let notification : INotificationModel = (await db.collection(COLLECTIONS.Notification).doc(req.body.id).get()).data() as INotificationModel;

          if ( !notification.userFilter?.includes( req.user.uid )) {
            throw new CommonError('Notification does not belong to you', { userId: req.user.uid, notificationId: req.body.id });
          }

          return await markSeenDb(req.body.id, notification);
        }, {
          req,
          res,
          next,
          successMessage: 'The notification has been marked as seen.',
        });
};
