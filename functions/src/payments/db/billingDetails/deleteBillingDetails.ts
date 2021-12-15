import { getBillingDetails } from './getBillingDetails';
import { BillingDetailsCollection } from './index';
import { IBillingDetails } from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';

/**
 * Deletes BillingDetails from the collection. 
 * 
 * @param userId - The ID of the the user that you want to delete his billing details
 */
export const deleteBillingDetails = async (userId: string): Promise<IBillingDetails> => {
  const latestBillingDetailsSnapshot = await getBillingDetails(userId);

  if (!latestBillingDetailsSnapshot) {
    logger.notice(`Cannot delete billing Details with ID ${userId} because it does not exist`);

    return null;
  }

  logger.notice(`Deleting BillingDetails of user ${userId}`, {
    snapshot: latestBillingDetailsSnapshot
  });

  // Delete the BillingDetails
  await BillingDetailsCollection.doc(userId).delete();

  // Save the deleted entity
  return latestBillingDetailsSnapshot;
};