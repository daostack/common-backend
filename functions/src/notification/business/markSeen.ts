const admin = require('firebase-admin');
const db = admin.firestore();

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { INotificationModel } from '../../shared/interfaces/INotificationModel';

export const markSeen = async (id: string) => {
  let notification : INotificationModel = (await db.collection(COLLECTIONS.Notification).doc(id).get()).data() as INotificationModel;

  notification.seen = true
  await db.collection(COLLECTIONS.Notification).doc(id).update(notification)
  return true   
}