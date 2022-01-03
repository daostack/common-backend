import { CommonError } from '../../../util/errors';
import { IBillingDetails } from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { BillingDetailsCollection } from './index';


export const getBillingDetails = async (userId: string): Promise<IBillingDetails> => {
  try {
    const res = await BillingDetailsCollection.where('userId', '==', userId).get();
    return res.docs[0]?.data();
  } catch (e) {
    throw new CommonError('Could not get billing details', e);
  }
};