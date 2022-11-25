import { Timestamp } from 'firebase-admin/firestore';
import { Payment } from '../../../shared/interfaces/payments/Payment';
import { PaymentsCollection } from './PaymentsCollection';

interface IUpdatePaymentOptions {
  useSet: boolean;
}

/**
 * Updates the payment in the backing store
 *
 * @param payment - The updated payment
 * @param options - Options object, modifying the set behaviour
 */
export const updatePayment = async (payment: Payment, options: Partial<IUpdatePaymentOptions> = {}): Promise<Payment> => {
  const paymentDoc = {
    ...payment,

    updatedAt: Timestamp.now()
  };

  if (options.useSet) {
    await PaymentsCollection
      .doc(paymentDoc.id)
      .set(paymentDoc);
  } else {
    await PaymentsCollection
      .doc(paymentDoc.id)
      .update(paymentDoc);
  }

  logger.info('Updating payment', {
    updatedPayment: paymentDoc,
    updatedAt: paymentDoc.updatedAt,
    previousUpdateAt: payment.updatedAt
  });

  return paymentDoc;
};