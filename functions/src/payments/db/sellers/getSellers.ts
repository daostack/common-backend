import { Query } from 'firebase-admin/firestore';
import { ArgumentError, CommonError } from '../../../util/errors';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { SellersCollection } from './SellersCollection';

interface getSellersOptions {
  status: string
}

export const getSellers = async (options: getSellersOptions, throwErr = true): Promise<ISeller[]> => {

  if (!options.status) {
    throw new ArgumentError('Missing args');
  }

  let sellersQuery: Query = SellersCollection;

  if (options.status) {
    sellersQuery = sellersQuery.where('status', '==', options.status);
  }

  try {
    const sellers = (await sellersQuery.get()).docs.map(seller => seller.data());
    return sellers as ISeller[];
  } catch (e) {
    if (throwErr) throw new CommonError('Could not get Sellers', e);
    return []
  }

};
