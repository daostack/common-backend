import { ArgumentError, NotFoundError } from '../../../util/errors';
import { Payment } from '../../../shared/interfaces/payments/Payment';
import { PaymentsCollection } from './PaymentsCollection';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


async function getPayment(paymentId: string, throws: true, manager?: TransactionManager): Promise<Payment | never>;
async function getPayment(paymentId: string, throws: false, manager?: TransactionManager): Promise<Payment | undefined>;
async function getPayment(paymentId: string, throws: boolean, manager?: TransactionManager) {
  if (!paymentId) throw new ArgumentError('paymentId', paymentId);

  const payment = manager ? 
    await manager.get(PaymentsCollection.doc(paymentId)) : 
    await PaymentsCollection.doc(paymentId).get();

  if (throws === true) {
    if (payment.exists) return payment.data() as Payment
    else throw new NotFoundError(paymentId, 'payment');
  };

  return payment?.data();
}

export { getPayment };