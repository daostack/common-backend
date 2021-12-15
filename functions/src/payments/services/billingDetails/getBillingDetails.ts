import {
    IBillingDetails
} from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { BillingDetailsDb } from '../../db/billingDetails';


export const getBillingDetails = async (userId: string): Promise<IBillingDetails> =>
    await BillingDetailsDb.get(userId);