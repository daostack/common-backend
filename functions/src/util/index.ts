import { Nullable } from '../shared/types/Nullable';
import { db as settingsDb } from '../settings';
import { Timestamp } from 'firebase-admin/firestore';

export const db = settingsDb;

export const isNullOrUndefined = (obj: Nullable<any>): boolean =>
  obj === null ||
  obj === undefined;

export const convertTimestampToDate = <T extends Record<string, any>>(obj: T & {
  createdAt: Timestamp;
  updatedAt: Timestamp;
}): T => {
  return {
    ...obj,
    createdAt: obj.createdAt.toDate(),
    updatedAt: obj.updatedAt.toDate()
  }
};

// ---- Reexports
export { externalRequestExecutor } from './externalRequestExecutor';
export { commonApp, commonRouter } from './commonApp';
export { addMonth } from './addMonth';
export { responseExecutor } from './responseExecutor';
