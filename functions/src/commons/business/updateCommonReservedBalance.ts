import admin from 'firebase-admin';
import FieldValue = admin.firestore.FieldValue;

import { commonsDb } from '../db';


import { ArgumentError } from '../../util/errors';
import { CommonUpdate } from '../../shared/interfaces/commons/Common';

export const updateCommonReservedBalance = async (
  commonId: string,
  amount: number,
  totalInvoicesAmount: number,
): Promise<void> => {
  if (
    !amount
    || !totalInvoicesAmount
  ) throw new ArgumentError('amount', amount);

  if (totalInvoicesAmount > amount)
    throw new ArgumentError(
      'Cannot have a higher actual amount from invoices from the initial amount in the proposal!',
      {
        totalInvoicesAmount,
        amount,
        commonId,
      }
    );

  const updatePayload: CommonUpdate = {

    reservedBalance: FieldValue.increment(amount * -1) as any,
    balance: FieldValue.increment(amount - totalInvoicesAmount) as any,
  };

  await commonsDb.update(updatePayload, commonId);
};
