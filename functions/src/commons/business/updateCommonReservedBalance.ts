import admin from 'firebase-admin';
import FieldValue = admin.firestore.FieldValue;

import { commonsDb } from '../db';
import { IUpdatableCommon } from '../../shared/interfaces/commons/IUpdatableCommon';
import { ArgumentError } from '../../util/errors';

export const updateCommonReservedBalance = async (
  commonId: string,
  amount: number,
  actualAmountFromInvoices: number,
): Promise<void> => {
  if (
    !amount
    || !actualAmountFromInvoices
  ) throw new ArgumentError('amount', amount);

  if (actualAmountFromInvoices > amount)
    throw new ArgumentError(
      'Cannot have a higher actual amount from invoices from the initial amount in the proposal!',
      {
        actualAmountFromInvoices,
        amount,
        commonId,
      }
    );

  const updatePayload: IUpdatableCommon = {
    id: commonId,

    reservedBalance: FieldValue.increment(amount * -1) as any,
    balance: FieldValue.increment(amount - actualAmountFromInvoices) as any,
  };

  await commonsDb.update(updatePayload);
};
