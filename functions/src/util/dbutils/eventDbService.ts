import { v4 } from 'uuid';
import { Timestamp, Transaction } from 'firebase-admin/firestore';

import { db } from '../index';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { BaseEntity } from '../../shared/interfaces';

export const eventCollection = db.collection(COLLECTIONS.Events);

export const createEvent = async (doc: Omit<IEvent, keyof BaseEntity>) => {
  const eventDoc: IEvent = {
    ...doc,
    id: v4(),

    createdAt: Timestamp.fromDate(new Date()),
    updatedAt: Timestamp.fromDate(new Date())
  };

  await eventCollection
    .doc(eventDoc.id)
    .set(eventDoc);

  return eventDoc;
};

export const createEventTransactional = async (doc: Omit<IEvent, keyof BaseEntity>, transaction: Transaction) => {
  const eventDoc: IEvent = {
    ...doc,
    id: v4(),

    createdAt: Timestamp.fromDate(new Date()),
    updatedAt: Timestamp.fromDate(new Date())
  };

  return transaction.set(eventCollection
    .doc(eventDoc.id), eventDoc)
};