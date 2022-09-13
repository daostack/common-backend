import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';

import { Common } from '../../shared/interfaces/commons/Common';

import { CommonsCollection } from './CommonsCollection';
import { BaseEntity } from '../../shared/interfaces';


export const add = async (common: Omit<Common, keyof BaseEntity>) => {
  const id = v4();

  const commonDoc = {
    ...common,
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),
    id
  };

  await CommonsCollection.doc(id).set(commonDoc);

  return commonDoc;
};


interface AddCommonTransactional {
  transaction: firestore.Transaction,
  common: Omit<Common, keyof BaseEntity>
}

export const addCommonTransactional = async ({ transaction, common }: AddCommonTransactional) => {
  const id = v4();

  const commonDoc = {
    ...common,
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),
    id
  };

  transaction.set(CommonsCollection.doc(id), commonDoc)

  return commonDoc;
};

