import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';

import { Common } from '../../shared/interfaces/commons/Common';

import { CommonsCollection } from './';
import { BaseEntity } from '../../shared/interfaces';


export const add = async (common: Omit<Common, keyof BaseEntity>): Promise<Common> => {
  const id = v4();

  const commonDoc = {
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),
    id,

    ...common,
  };


  await CommonsCollection.doc(id).set(commonDoc);

  return { ...commonDoc };
};
