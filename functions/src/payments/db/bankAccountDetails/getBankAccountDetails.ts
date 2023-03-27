import { CommonError } from '../../../util/errors';
import { IBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { BankAccountDetailsCollection } from './BankAccountDetailsCollection';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';

export const getBankAccountDetails = async (userId: string, manager?: TransactionManager): Promise<IBankAccountDetails> => {
  try {
    const res = manager ? 
      await manager.query(BankAccountDetailsCollection.where('userId', '==', userId)) : 
      await BankAccountDetailsCollection.where('userId', '==', userId).get();
      
    return res.docs[0]?.data();
  } catch (e) {
    throw new CommonError('Could not get bank account details', e);
  }
};
