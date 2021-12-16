import { CommonError } from '../../../util/errors';
import { BillingDetailsCollection } from './index';


export const deleteBillingDetails = async (userId: string) => {
  try {
    return await BillingDetailsCollection.doc(userId).delete();
  } catch (e) {
    throw new CommonError('Could not delete billing details', e);
  }
}
