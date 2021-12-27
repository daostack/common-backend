import { CommonError } from '../../../util/errors';
import { BankAccountDetailsCollection } from './index';


export const deleteBankAccountDetails = async (userId: string) => {
  try {
    return await BankAccountDetailsCollection.doc(userId).delete();
  } catch (e) {
    throw new CommonError('Could not delete bank account details', e);
  }
}
