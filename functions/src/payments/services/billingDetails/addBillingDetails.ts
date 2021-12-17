import { IBillingDetails } from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { BillingDetailsDb } from '../../db/billingDetails';


export const addBillingDetails = async (details: IBillingDetails, userId: string): Promise<IBillingDetails> => 
    await BillingDetailsDb.add(details, userId);
