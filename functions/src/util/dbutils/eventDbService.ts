import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';

import { db } from '../index';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { BaseEntity } from '../../shared/interfaces';
import { TransactionManager } from './TransactionManager';

export const eventCollection = db.collection(COLLECTIONS.Events);

export const createEvent = async (doc: Omit<IEvent, keyof BaseEntity>, manager?: TransactionManager) => {
  const eventDoc: IEvent = {
    ...doc,
    id: v4(),

    createdAt: Timestamp.fromDate(new Date()),
    updatedAt: Timestamp.fromDate(new Date())
  };

  if (manager) {
    manager.set(eventCollection
      .doc(eventDoc.id), eventDoc)
  } else {
    await eventCollection
      .doc(eventDoc.id)
      .set(eventDoc);
  }

  return eventDoc;
};
