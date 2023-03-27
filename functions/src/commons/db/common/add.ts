import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';

import { Common } from '../../../shared/interfaces/commons/Common';

import { CommonsCollection } from './CommonsCollection';
import { BaseEntity } from '../../../shared/interfaces';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


export const add = async (common: Omit<Common, keyof BaseEntity>, manager?: TransactionManager) => {
  const id = v4();

  const commonDoc = {
    ...common,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id
  };

  if (manager) {
    manager.set(await CommonsCollection.doc(id),commonDoc);
  } else {
    await CommonsCollection.doc(id).set(commonDoc);
  }
  
  return commonDoc;
};