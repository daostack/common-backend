import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';

import { Common } from '../../shared/interfaces/commons/Common';
import { BaseEntity } from '../../shared/types/BaseEntity';
import { CommonsCollection } from './';

/**
 * Add the id to the passed common object and
 * saves it to the database
 *
 * @param common - The common that we want to save
 */
export const add = async (common: Omit<Common, BaseEntity>): Promise<Common> => {
  const commonDoc = {
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),


    ...common,
  };

  const id = v4();

  const commonRef = CommonsCollection.doc(id);

  await commonRef.set(commonDoc)

  return { ...createdCommon, id };
};
