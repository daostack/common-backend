/* eslint-disable no-console */
import admin, {MapToCollection} from '../firebase';
import {
  updateRowsWithCommons,
  updateRowsWithProposals,
  updateRowsWithSubscription
} from './PaymentRow';
import fs from 'fs';
import converter from 'json-2-csv';
import {IPayment} from '../../functions/src/shared/interfaces';
import {PaymentRow} from '../types';
import {rowToCSVObject} from './PaymentRow';

const getRows = async () => {
  try {
    const rows = await admin
      .firestore()
      .collection('payments')
      .where('status', 'not-in', ['failed', 'pending'])
      .get()
      .then((rows) =>
        MapToCollection<IPayment, PaymentRow>((payment) => ({
          payment
        }))(rows as admin.firestore.QuerySnapshot<IPayment>)
      );

    await Promise.all([
      updateRowsWithSubscription(rows),
      updateRowsWithCommons(rows),
      updateRowsWithProposals(rows)
    ]);
    await fs.promises.writeFile(
      'payments.csv',
      await converter.json2csvAsync(rows.map(rowToCSVObject))
    );
  } catch (error) {
    console.log('error', error);
  }
};

getRows();
