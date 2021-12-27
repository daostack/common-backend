import { CommonError } from '../../../util/errors';
import { IBankAccountDetails } from '../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails';
import { BankAccountDetailsCollection } from './index';


export const getBankAccountDetails = async (userId: string): Promise<IBankAccountDetails> => {
  try {
    return (await BankAccountDetailsCollection.doc(userId).get()).data();
  } catch (e) {
    throw new CommonError('Could not get bank account details', e);
  }
};