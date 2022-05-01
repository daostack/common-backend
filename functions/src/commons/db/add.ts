import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';

import { ICommon } from '../../shared/interfaces/commons/ICommon';
import { BaseEntity } from '../../shared/types/BaseEntity';
import { CommonsCollection } from './';

type OmittedCommonCreationProperties = 'raised' | 'balance' | 'proposalCount' | 'discussionCount' | 'messageCount';

/**
 * Add the id to the passed common object and
 * saves it to the database
 *
 * @param common - The common that we want to save
 */
export const add = async (
  common: Omit<
    ICommon,
    (BaseEntity | OmittedCommonCreationProperties)
  >
): Promise<ICommon> => {
  const commonDoc: ICommon = {
    id: v4(),

    createdAt: firestore.Timestamp.fromDate(new Date()),
    updatedAt: firestore.Timestamp.fromDate(new Date()),

    raised: 0,
    balance: 0,
    reservedBalance: 0,
    proposalCount: 0,
    discussionCount: 0,
    messageCount: 0,

    ...common,
  };

  if (process.env.NODE_ENV === 'test') { //rethink
    commonDoc['testCreated'] = true;
  }

  await CommonsCollection
    .doc(commonDoc.id)
    .set(commonDoc);

  return commonDoc;
};
