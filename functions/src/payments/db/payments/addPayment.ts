
import { v4 } from 'uuid';
import { Timestamp } from 'firebase-admin/firestore';

import { BaseEntity } from '../../../shared/interfaces';
import { SharedOmit } from '../../../shared/types/SharedOmit';
import { Payment } from '../../../shared/interfaces/payments/Payment';
import { PaymentsCollection } from './PaymentsCollection';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';

/**
 * Prepares the passed payment for saving and saves it. Please note that
 * there is *no* validation being done here. *Do not use directly!*
 *
 * @param payment - the payment to be saved
 */
export const addPayment = async (payment: SharedOmit<Payment, keyof BaseEntity>, id?: string, manager?: TransactionManager): Promise<Payment> => {
  const paymentDoc: Payment = {
    id: id || v4(),
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    ...payment
  };

  if (manager) {
    manager.set(PaymentsCollection
      .doc(paymentDoc.id), paymentDoc)
  } else {
    await PaymentsCollection
      .doc(paymentDoc.id)
      .set(paymentDoc);
  }
  

  return paymentDoc;
};