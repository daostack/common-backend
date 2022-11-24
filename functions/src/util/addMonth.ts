import moment from 'moment';
import { Timestamp } from 'firebase-admin/firestore';

export const addMonth = (date: Date | Timestamp): Date => {
  if (!(date instanceof Date)) {
    date = date.toDate();
  }

  return moment(date).add(1, 'months').toDate();
};