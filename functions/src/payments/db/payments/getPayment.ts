import { ArgumentError, NotFoundError } from '../../../util/errors';

import { Payment } from '../../../shared/interfaces/payments/Payment';
import { PaymentsCollection } from './PaymentsCollection';


async function getPayment(paymentId: string, throws: true): Promise<Payment | never>;
async function getPayment(paymentId: string, throws: false): Promise<Payment | undefined>;
async function getPayment(paymentId: string, throws: boolean) {
  if (!paymentId) throw new ArgumentError('paymentId', paymentId);

  const payment = await PaymentsCollection
    .doc(paymentId)
    .get();

  if (throws === true) {
    if (payment.exists) return payment.data() as Payment
    else throw new NotFoundError(paymentId, 'payment');
  };

  return payment?.data();
}

export { getPayment };