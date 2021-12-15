import { createBillingDetailsValidationSchema } from '../../shared/interfaces/billingDetails/CreateBillingDetails';
import { billingDetailsDb } from '../db';

export const createBillingDetails = async (body: typeof createBillingDetailsValidationSchema) : Promise<void> => {
  return await billingDetailsDb.createBillingDetails(body);

}