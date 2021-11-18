import admin from 'firebase-admin';

import Timestamp = admin.firestore.Timestamp;

export interface IBaseEntity {
  /**
   * The main identifier of the common
   */
  id: string;

  /**
   * The time that the entity
   * was created
   */
  createdAt: Timestamp;

  /**
   * The last time that the entity
   * was modified
   */
  updatedAt: Timestamp;
}
