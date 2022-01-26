import admin from 'firebase-admin';

export interface TimestampJSON {
  _seconds: number;
  _nanoseconds: number;
}

export const timestampToDate = (
  timestamp: admin.firestore.Timestamp | TimestampJSON
) => {
  return (
    'toDate' in timestamp
      ? timestamp
      : new admin.firestore.Timestamp(
          timestamp._seconds,
          timestamp._nanoseconds
        )
  ).toDate();
};

export const timestampToDateString = (
  timestamp: admin.firestore.Timestamp | TimestampJSON
): string => timestampToDate(timestamp).toISOString();

export const timestampToDateNumber = (
  timestamp: admin.firestore.Timestamp | TimestampJSON
): number => timestampToDate(timestamp).getUTCDate();

