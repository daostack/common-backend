import { TransactionManager } from '../../../util/dbutils/TransactionManager';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { ArgumentError, CommonError } from '../../../util/errors';

import { SellersCollection } from './SellersCollection';


interface IGetSellerArgs {
  userId?: string
  sellerId?: string
}

async function getSeller(payload: IGetSellerArgs, throws: true, manager?: TransactionManager): Promise<ISeller | never>;
async function getSeller(payload: IGetSellerArgs, throws: false, manager?: TransactionManager): Promise<ISeller | undefined>;
async function getSeller(payload: IGetSellerArgs, throws: boolean, manager?: TransactionManager) {

  const { userId, sellerId } = payload

  if (!userId && !sellerId) {
    throw new ArgumentError('Missing args (getSeller)', { userId, sellerId });
  }

  let seller;

  if (sellerId) {
    seller = manager ? 
      (await manager.get(SellersCollection.doc(sellerId)))?.data() : 
      (await SellersCollection.doc(sellerId).get())?.data()
  } else {
    seller = manager ?  
      (await manager.query(SellersCollection.where('userId', '==', userId))).docs[0]?.data() : 
      (await SellersCollection.where('userId', '==', userId).get()).docs[0]?.data()
  }


  if (throws === true) {
    if (seller) return seller as ISeller
    else throw new CommonError('Seller not found', payload);
  };

  return seller;

}

export { getSeller }

