import { CommonError } from '../../../util/errors';
import { IBillingDetails } from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { BillingDetailsCollection } from './index';


export const getBillingDetails = async (userId: string): Promise<IBillingDetails> => {
  try {
    return (await BillingDetailsCollection.doc(userId).get()).data();
  } catch (e) {
    throw new CommonError('Could not get billing details', e);
  }
};