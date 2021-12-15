import {
    IBillingDetails
} from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { BillingDetailsDb } from '../../db/billingDetails';


export const deleteBillingDetails = async (userId: string): Promise<IBillingDetails> =>
    await BillingDetailsDb.delete(userId);