import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";

import { DbOperationConfig, DbOperationType, setOperation } from "../index";
import { COLLECTIONS, EVENT_TYPES } from "../../shared/enums";
import { IEvent, BaseEntity } from "../../shared/interfaces";
import { db } from "../../settings";
import type { Except } from "type-fest";

export const eventCollection = db.collection(COLLECTIONS.Events);

export const createEvent = async (
  doc: Except<IEvent, keyof BaseEntity> & { id?: string },
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const eventDoc: IEvent = {
    ...doc,
    id: doc.id || v4(),
    createdAt: Timestamp.fromDate(new Date()),
    updatedAt: Timestamp.fromDate(new Date()),
  };

  await setOperation(dbConfig, eventCollection.doc(eventDoc.id), eventDoc);

  return eventDoc;
};
