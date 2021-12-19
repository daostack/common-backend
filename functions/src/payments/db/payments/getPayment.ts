import { ArgumentError, NotFoundError } from '../../../util/errors';

import { IPayment } from '../../../shared/interfaces/payments/IPayment';
import { PaymentsCollection } from './index';

/**
 * @param paymentId - The ID of the payment
 *
 * @throws { ArgumentError } - If the paymentId param is with falsy value
 * @throws { NotFoundError } - If the payment is not found
 *
 * @returns - The found payment
 */
export const getPayment = async (paymentId: string, throwErr = true): Promise<IPayment> => {
  if (!paymentId) {
    throw new ArgumentError('paymentId', paymentId);
  }

  const payment = (await PaymentsCollection
    .doc(paymentId)
    .get()).data();

  if (!payment && throwErr) {
    throw new NotFoundError(paymentId, 'payment');
  }

  return payment;
};