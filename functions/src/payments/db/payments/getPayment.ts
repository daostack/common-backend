import { ArgumentError, NotFoundError } from "../../../util/errors";

import { Payment } from "../../../shared/interfaces";
import { PaymentsCollection } from "./PaymentsCollection";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
} from "../../../util";

async function getPayment(
  paymentId: string,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<Payment | never>;
async function getPayment(
  paymentId: string,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<Payment | undefined>;
async function getPayment(
  paymentId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  if (!paymentId) throw new ArgumentError("paymentId", paymentId);

  const payment = await getOperation(
    dbConfig,
    PaymentsCollection.doc(paymentId)
  );

  if (throws === true) {
    if (payment.exists) return payment.data() as Payment;
    else throw new NotFoundError(paymentId, "payment");
  }

  return payment?.data();
}

export { getPayment };
