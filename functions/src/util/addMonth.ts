import { Timestamp } from "firebase-admin/firestore";
import dayjs from "dayjs";

export const addMonth = (date: Date | Timestamp): Date => {
  if (!(date instanceof Date)) {
    date = date.toDate();
  }

  return dayjs(date).add(1, "months").toDate();
};
