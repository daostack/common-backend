import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';

import { Common } from '../../shared/interfaces/commons/Common';

import { CommonsCollection } from './';
import { BaseEntity } from '../../shared/interfaces';


export const add = async (common: Omit<Common, keyof BaseEntity>): Promise<Common> => {
  const commonDoc = {
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),


    ...common,
  };

  const id = v4();

  const commonRef = CommonsCollection.doc(id);

  await commonRef.set(commonDoc)

  return { ...commonDoc, id };
};
