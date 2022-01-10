import { ArgumentError, NotFoundError } from '../../../util/errors';

import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { SellersCollection } from './index';

/**
 * @param sellerId - The ID of the seller
 *
 * @throws { ArgumentError } - If the sellerId param is with falsy value
 * @throws { NotFoundError } - If the seller is not found
 *
 * @returns - The found seller
 */
export const getSeller = async (sellerId: string, throwErr = true): Promise<ISeller> => {
  if (!sellerId) {
    throw new ArgumentError('sellerId', sellerId);
  }

  const seller = (await SellersCollection
    .doc(sellerId)
    .get()).data();

  if (!seller && throwErr) {
    throw new NotFoundError(sellerId, 'seller');
  }

  return seller;
};