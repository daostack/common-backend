import { BillingDetailsDb } from '../../db/billingDetails';


export const deleteBillingDetails = async (userId: string) => await BillingDetailsDb.delete(userId);