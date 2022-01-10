import admin from 'firebase-admin';
import FieldValue = admin.firestore.FieldValue;

import { commonDb } from '../database';
import { IUpdatableCommon } from '../../shared/interfaces/IUpdatableCommon';
import { ArgumentError } from '../../util/errors';

export const updateCommonReservedBalance = async (commonId: string, amount: number): Promise<void> => {
  if (!amount) {
    throw new ArgumentError('amount', amount);
  }

  const updatePayload: IUpdatableCommon = {
    id: commonId,

    reservedBalance: FieldValue.increment(amount * -1) as any,
  };

  await commonDb.update(updatePayload);
};
