import { v4 } from "uuid";
import { Timestamp, Transaction } from "firebase-admin/firestore";

import { Common, BaseEntity } from "../../../shared/interfaces";

import { CommonsCollection } from "./CommonsCollection";

export const add = async (common: Omit<Common, keyof BaseEntity>) => {
  const id = v4();

  const commonDoc = {
    ...common,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id,
  };

  await CommonsCollection.doc(id).set(commonDoc);

  return commonDoc;
};

interface AddCommonTransactional {
  transaction: Transaction;
  common: Omit<Common, keyof BaseEntity>;
}

export const addCommonTransactional = async ({
  transaction,
  common,
}: AddCommonTransactional) => {
  const id = v4();

  const commonDoc = {
    ...common,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id,
  };

  transaction.set(CommonsCollection.doc(id), commonDoc);

  return commonDoc;
};
