import { firestore } from 'firebase-admin';
import { v4 } from 'uuid';

import { BaseEntity } from '../../../shared/types/BaseEntity';
import { SharedOmit } from '../../../shared/types/SharedOmit';

import { IPayout } from '../../../shared/interfaces/IPayout';
import { PayoutsCollection } from './index';

/**
 * Prepares the passed payout for saving and saves it. Please note that
 * there is *no* validation being done here. *Do not use directly!*
 *
 * @param payout - the payout to be saved
 */
export const addPayout = async (payout: SharedOmit<IPayout, BaseEntity>): Promise<IPayout> => {
  const payoutDoc: IPayout = {
    id: v4(),

    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),

    ...payout
  };

  if (process.env.NODE_ENV === 'test') {
    payoutDoc['testCreated'] = true;
  }

  await PayoutsCollection
    .doc(payoutDoc.id)
    .set(payoutDoc);

  return payoutDoc;
};