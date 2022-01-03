import { CommonError } from '../../../util/errors';
import { BillingDetailsCollection } from './index';


export const deleteBillingDetails = async (userId: string) => {
  try {
    const res = await BillingDetailsCollection.where('userId', '==', userId).get();
    await res.docs[0].ref.delete();

    return res.docs[0].data(); 
  } catch (e) {
    throw new CommonError('Could not delete billing details', e);
  }
}
