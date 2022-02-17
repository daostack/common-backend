import admin from "firebase-admin";
import FieldValue = admin.firestore.FieldValue;

import { commonDb } from "../database";
import { IUpdatableCommon } from "../../shared/interfaces/IUpdatableCommon";
import { ArgumentError } from "../../util/errors";

/**
 * Update the common balance and total raised value
 *
 * @param commonId - The ID of the common that we want to change the value for
 * @param amount - The amount in cents that we want to modify with. Can be positive or negative, but not 0. If the
 *    value is positive integer both the raised and balance amount will be updated.
 *
 *  If it is negative - the balance will be updated and the negative value will be added as positive to the reserved balance,
 *  until payout is complete
 *
 * @throws { ArgumentError } - If the amount is 0
 *
 * @returns Promise
 */
export const updateCommonBalance = async (
  commonId: string,
  amount: number
): Promise<void> => {
  if (!amount) {
    throw new ArgumentError("amount", amount);
  }

  const updatePayload: IUpdatableCommon = {
    id: commonId,

    balance: FieldValue.increment(amount) as any,
    active: true,
  };

  // Modify the total raised value only if the amount
  // is positive.
  if (amount > 0) {
    updatePayload.raised = FieldValue.increment(amount) as any;
  } else if (amount < 0) {
    updatePayload.reservedBalance = FieldValue.increment(
      Math.abs(amount)
    ) as any;
  }

  await commonDb.update(updatePayload);
};
