
import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';
import { BaseEntity } from '../../../shared/types/BaseEntity';
import { SharedOmit } from '../../../shared/types/SharedOmit';
import { IPayment } from '../../../shared/interfaces/payments/IPayment';
import { PaymentsCollection } from './index';

type OmittedProperties = BaseEntity | 'fees';

/**
 * Prepares the passed payment for saving and saves it. Please note that
 * there is *no* validation being done here. *Do not use directly!*
 *
 * @param payment - the payment to be saved
 */
export const addPayment = async (payment: SharedOmit<IPayment, OmittedProperties>): Promise<IPayment> => {
  const paymentDoc: IPayment = {
    id: v4(),

    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),

    fees: {
      amount: 0,
      currency: 'ILS'
    },

    ...payment
  };

  if (process.env.NODE_ENV === 'test') {
    paymentDoc['testCreated'] = true;
  }

  await PaymentsCollection
    .doc(paymentDoc.id)
    .set(paymentDoc);

  return paymentDoc;
};