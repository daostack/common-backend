import admin from 'firebase-admin';
import QuerySnapshot = admin.firestore.QuerySnapshot;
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

  let sellersQuery: any = SellersCollection;

  if (options.status) {
    sellersQuery = sellersQuery.where('status', '==', options.status);
  }

  try {
    let sellers: ISeller[] = (await sellersQuery.get() as QuerySnapshot<ISeller>).docs.map(seller => seller.data());
    return sellers;
  } catch (e) {
    if (throwErr) throw new CommonError('Could not get Sellers', e);
    return []
  }

};
