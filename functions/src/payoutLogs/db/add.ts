import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';
import { IPayoutLog } from '../../shared/interfaces/IPayoutLog';
import { BaseEntity } from '../../shared/types/BaseEntity';
import { PayoutLogCollection } from './index';

/**
 * Add the id to the passed payoutLog object and
 * saves it to the database
 *
 * @param payoutLog - The log that we want to save
 */
export const addPayoutLog = async (payoutLog: Omit<IPayoutLog, BaseEntity>): Promise<IPayoutLog> => {
  const payoutLogDoc: IPayoutLog = {
    id: v4(),
    createdAt: firestore.Timestamp.fromDate(new Date()),
    updatedAt: firestore.Timestamp.fromDate(new Date()),
    ...payoutLog
  };
  
  await PayoutLogCollection
    .doc(payoutLogDoc.id)
    .set(payoutLogDoc);

  return payoutLogDoc;
};
