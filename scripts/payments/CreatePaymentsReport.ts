/* eslint-disable no-console */
import admin, {MapToCollection} from '../firebase';
import {
  updatePaymentsDataWithCommons,
  updatePaymentsDataWithPayerIdentity,
  updatePaymentsDataWithProposals,
  updatePaymentsDataWithSubscription
} from './PaymentData';
import fs from 'fs';
import converter from 'json-2-csv';
import {IPayment} from '../../functions/src/shared/interfaces';
import {PaymentData} from '../types';
import {
  paymentDataToPaymentCSVObject,
  paymentDataToPaymentCSVPerUser
} from './PaymentCSV';

const getPaymentData = async () => {
  const rows = await admin
    .firestore()
    .collection('payments')
    .where('status', 'not-in', ['failed', 'pending'])
    .get()
    .then((rows) =>
      MapToCollection<IPayment, PaymentData>((payment) => ({
        payment
      }))(rows as admin.firestore.QuerySnapshot<IPayment>)
    );

  await Promise.all([
    updatePaymentsDataWithSubscription(rows),
    updatePaymentsDataWithCommons(rows),
    updatePaymentsDataWithProposals(rows),
    updatePaymentsDataWithPayerIdentity(rows)
  ]);
  return rows;
};

const getRows = async () => {
  try {
    const paymentsData = await getPaymentData();
    await fs.promises.writeFile(
      'payments.csv',
      await converter.json2csvAsync(paymentsData.map(paymentDataToPaymentCSVObject))
    );
    await fs.promises.writeFile(
      'payments-per-user.csv',
      await converter.json2csvAsync(paymentDataToPaymentCSVPerUser(paymentsData))
    );
  } catch (error) {
    console.log('error', error);
  }
};

getRows();
