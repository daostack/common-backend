import { firestore } from 'firebase-admin';

export interface BaseEntity {
  id: string;

  createdAt: firestore.Timestamp;

  updatedAt: firestore.Timestamp;
}
