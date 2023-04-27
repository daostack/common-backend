import { v4 } from 'uuid';
import { Timestamp, Transaction } from 'firebase-admin/firestore';

import { Common } from '../../../shared/interfaces/commons/Common';

import { CommonsCollection } from './CommonsCollection';
import { BaseEntity } from '../../../shared/interfaces';
import { DbOperationConfig, setOperation } from '../../../util/db/operations';
import { CommonError } from '../../../util/errors';


export const add = async (common: Omit<Common, keyof BaseEntity>, config?: DbOperationConfig) => {
  const id = v4();

  const commonDoc = {
    ...common,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id
  };

  try {
    await setOperation(config, CommonsCollection.doc(id), commonDoc);
  } catch (err) {
    throw new CommonError('Could not create a user', err);
  }

  return commonDoc;
};


interface AddCommonTransactional {
  transaction: Transaction,
  common: Omit<Common, keyof BaseEntity>
}

export const addCommonTransactional = async ({ transaction, common }: AddCommonTransactional) => {
  const id = v4();

  const commonDoc = {
    ...common,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id
  };

  transaction.set(CommonsCollection.doc(id), commonDoc)

  return commonDoc;
};

