import { Timestamp } from 'firebase-admin/firestore';
import { Nullable } from '../shared';
import { db as settingsDb } from '../settings';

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
export * from './addMonth';
export * from './axios';
export * from './backup';
export * from './circleIndexGuard';
export * from './commonApp';
export * from './createErrorResponse';
export * from './environment';
export * from './errors';
export * from './dbutils';
export * from './externalRequestExecutor';
export * from './getCommonLink';
export * from './getDiscussionLink';
export * from './getDiscussionMessageLink';
export * from './getEnumKeyByEnumValue';
export * from './getProposalLink';
export * from './helpers';
export * from './isDefined';
export * from './logger';
export * from './middleware';
export * from './redis';
export * from './responseExecutor';
export * from './round2Decimal';
export * from './templates';
