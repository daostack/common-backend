import { ArgumentError, NotFoundError, CommonError } from '../../../util/errors';

import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { SellersCollection } from './index';


interface IGetSellerArgs {
  userId?: string
  sellerId?: string
}

export const getSeller = async ({ userId, sellerId }: IGetSellerArgs, throwErr = true): Promise<ISeller> => {
  if (!userId && !sellerId) {
    throw new ArgumentError('Missing args (getSeller)');
  }

  if (sellerId) {
    const seller = (await SellersCollection
      .doc(sellerId)
      .get()).data();
  
    if (!seller && throwErr) {
      throw new NotFoundError(userId, 'seller');
    }

    return seller;
  }

  try {
    const res = await SellersCollection.where('userId', '==', userId).get();
    return res.docs[0]?.data();
  } catch (e) {
    throw new CommonError('Could not get Seller', e);
  }
};