import { ArgumentError, NotFoundError } from '../../../util/errors';

import { SellersCollection } from './index';


interface IGetSellerArgs {
  userId?: string
  sellerId?: string
}

export const getSeller = async ({ userId, sellerId }: IGetSellerArgs, throwErr = true) => {
  if (!userId && !sellerId) {
    throw new ArgumentError('Missing args (getSeller)', { userId, sellerId });
  }

  if (sellerId) {
    const seller = (await SellersCollection
      .doc(sellerId)
      .get()).data();

    if (!seller && throwErr) {
      throw new NotFoundError(sellerId, 'seller');
    }

    if (!seller) {
      return
    }

    return seller;
  }

  const res = await SellersCollection.where('userId', '==', userId).get();

  const seller = res.docs[0]?.data();

  if (!seller && throwErr) {
    throw new NotFoundError(userId, 'seller');
  }

  return seller
};
