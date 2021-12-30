import { paymentDataToCommonPaymentsRows } from './PaymentCSV';
/* eslint-disable no-console */
import admin, {MapToCollection, batchProcess} from '../firebase';
import {PaymentData, PaymentDataError} from './PaymentData';
import fs from 'fs';
import converter from 'json-2-csv';
import {IPayment} from './old-interface';
import {
  paymentDataToUserPaymentsPerCommonRows,
  paymentDataToPaymentPerUserRows
} from './PaymentCSV';

const paymentRecordSnapshotToPaymentsData = MapToCollection<
  IPayment,
  PaymentData
>(async (data) => {
  return new PaymentData(data);
});

const process = (errors: PaymentDataError[]) => async (
  snap: admin.firestore.QuerySnapshot<IPayment>
) => {
  const payments = await paymentRecordSnapshotToPaymentsData(snap);
  const localErrors = await PaymentData.update(payments);
  errors.push(...localErrors);
  return payments;
};

const query = admin
  .firestore()
  .collection('payments')
  .limit(10) as admin.firestore.CollectionReference<IPayment>;

const getRows = async () => {
  try {
    const errors: PaymentDataError[] = [];
    const paymentsData = await batchProcess(query, process(errors), 1000);
    console.log(
      PaymentDataError.groupErrors(
        errors,
        PaymentDataError.defaultGroupErrorsUpdate
      )
    );

    await fs.promises.writeFile(
      'pay-ins-common.csv',
      await converter.json2csvAsync(paymentsData.map((p) => p.rowData))
    );
    await fs.promises.writeFile(
      'payments-per-user.csv',
      await converter.json2csvAsync(
        paymentDataToPaymentPerUserRows(paymentsData)
      )
    );
    await fs.promises.writeFile(
      'payments-per-common.csv',
      await converter.json2csvAsync(
        paymentDataToUserPaymentsPerCommonRows(paymentsData)
      )
    );
    await fs.promises.writeFile(
      'balances.csv',
      await converter.json2csvAsync(
        paymentDataToCommonPaymentsRows(paymentsData)
      )
    );
  } catch (error) {
    console.log('error', error);
  }
};

getRows();
