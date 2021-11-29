import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';

import { db } from '../index';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { IEventEntity } from '../../event/types';
import { BaseEntity } from '../../shared/types/BaseEntity';

export const eventCollection = db.collection(COLLECTIONS.Events);

export const createEvent = async (doc: Omit<IEventEntity, BaseEntity>): Promise<IEventEntity> => {
  const eventDoc: IEventEntity = {
    ...doc,
    id: v4(),

    createdAt: firestore.Timestamp.fromDate(new Date()),
    updatedAt: firestore.Timestamp.fromDate(new Date())
  };

  await eventCollection
    .doc(eventDoc.id)
    .set(eventDoc);

  return eventDoc;
};