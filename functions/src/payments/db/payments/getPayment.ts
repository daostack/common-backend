import { ArgumentError, NotFoundError } from '../../../util/errors';

import { IPayment } from '../../../shared/interfaces/payments/IPayment';
import { PaymentsCollection } from './index';


async function getPayment(paymentId: string, throws: true): Promise<IPayment | never>;
async function getPayment(paymentId: string, throws: false): Promise<IPayment | undefined>;
async function getPayment(paymentId: string, throws: boolean) {
  if (!paymentId) throw new ArgumentError('paymentId', paymentId);

  const payment = await PaymentsCollection
    .doc(paymentId)
    .get();

  if (throws === true) {
    if (payment.exists) return payment.data() as IPayment
    else throw new NotFoundError(paymentId, 'payment');
  };

  return payment?.data();
}

export { getPayment };