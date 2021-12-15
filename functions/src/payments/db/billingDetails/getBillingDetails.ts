import { ArgumentError, NotFoundError } from '../../../util/errors';

import { IBillingDetails } from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { BillingDetailsCollection } from './index';

/**
 * @param userId - The document ID of the billingDetails.
 *
 * @throws { ArgumentError } - If the userId param is with falsy value
 * @throws { NotFoundError } - If the billingDetails is not found
 *
 * @returns - The found billingDetails
 */
export const getBillingDetails = async (userId: string, throwErr = true): Promise<IBillingDetails> => {
  if (!userId) {
    throw new ArgumentError('userId', userId);
  }

  const billingDetails = (await BillingDetailsCollection.doc(userId).get()).data();

  if (!billingDetails && throwErr) {
    throw new NotFoundError(userId, 'billingDetails');
  }

  return billingDetails;
};