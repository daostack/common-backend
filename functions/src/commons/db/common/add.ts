import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";

import { Common, BaseEntity } from "../../../shared/interfaces";

import { CommonsCollection } from "./CommonsCollection";
import {
  DbOperationConfig,
  DbOperationType,
  setOperation,
} from "../../../util";

export const add = async (
  common: Omit<Common, keyof BaseEntity>,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const id = v4();

  const commonDoc: Common = {
    ...common,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id,
  };

  await setOperation(dbConfig, CommonsCollection.doc(id), commonDoc);

  return commonDoc;
};
