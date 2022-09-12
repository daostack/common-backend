
import { v4 } from 'uuid';
import { firestore } from 'firebase-admin';
import { BaseEntity } from '../../../shared/interfaces';
import { SharedOmit } from '../../../shared/types/SharedOmit';
import { Payment } from '../../../shared/interfaces/payments/Payment';
import { PaymentsCollection } from './PaymentsCollection';

/**
 * Prepares the passed payment for saving and saves it. Please note that
 * there is *no* validation being done here. *Do not use directly!*
 *
 * @param payment - the payment to be saved
 */
export const addPayment = async (payment: SharedOmit<Payment, keyof BaseEntity>, id?: string): Promise<Payment> => {
  const paymentDoc: Payment = {
    id: id || v4(),
    createdAt: firestore.Timestamp.now(),
    updatedAt: firestore.Timestamp.now(),
    ...payment
  };

  await PaymentsCollection
    .doc(paymentDoc.id)
    .set(paymentDoc);

  return paymentDoc;
};