import { v4 } from 'uuid';
import { Timestamp, Transaction } from 'firebase-admin/firestore';

import { db } from '../index';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { IEvent } from '../../shared/interfaces/events/IEvent';
import { BaseEntity } from '../../shared/interfaces';
import { setOperation } from './operations/set';
import { DbOperationConfig } from './operations';

export const eventCollection = db.collection(COLLECTIONS.Events);

export const createEvent = async (doc: Omit<IEvent, keyof BaseEntity>, config?: DbOperationConfig) => {
  const eventDoc: IEvent = {
    ...doc,
    id: v4(),

    createdAt: Timestamp.fromDate(new Date()),
    updatedAt: Timestamp.fromDate(new Date())
  };

  await setOperation(config, eventCollection.doc(eventDoc.id), eventDoc);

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