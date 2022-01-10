import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';

import { ICommon } from '../../shared/interfaces/ICommon';
import { OmittedCommonCreationProperties } from '../../shared/types/OmittedCommonCreationProperties';
import { BaseEntity } from '../../shared/types/BaseEntity';
import { CommonsCollection } from './index';

/**
 * Add the id to the passed common object and
 * saves it to the database
 *
 * @param common - The common that we want to save
 */
export const addCommon = async (common: Omit<ICommon, BaseEntity | OmittedCommonCreationProperties>): Promise<ICommon> => {
  const commonDoc: ICommon = {
    id: v4(),

    createdAt: firestore.Timestamp.fromDate(new Date()),
    updatedAt: firestore.Timestamp.fromDate(new Date()),

    raised: 0,
    balance: 0,
    reservedBalance: 0,

    ...common
  };

  if(process.env.NODE_ENV === 'test') {
    commonDoc['testCreated'] = true;
  }

  await CommonsCollection
    .doc(commonDoc.id)
    .set(commonDoc);

  return commonDoc;
};
