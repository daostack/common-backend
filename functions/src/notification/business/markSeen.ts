const admin = require('firebase-admin');
const db = admin.firestore();

import { INotificationModel } from '../../shared/interfaces/INotificationModel';
import { Nullable } from '../../shared/types/Nullable';
import { CommonError } from '../../util/errors';
const COLLECTION_NAME = 'notification';

export const markSeen = async (id: string, userId: string) => {
  let notification : INotificationModel = (await db.collection(COLLECTION_NAME).doc(id).get()).data() as Nullable<INotificationModel>;

  if ( !notification.userFilter.includes( userId )) {
    throw new CommonError('Notification does not belong to you', { });
  }

  notification.seen = true
  await db.collection(COLLECTION_NAME).doc(id).update(notification)
  return true   
}