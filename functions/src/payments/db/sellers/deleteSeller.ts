import { v4 } from 'uuid';
import { deletedDb } from '../../../util/deleted/database';
import { IDeletedEntity } from '../../../util/deleted/types';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { getSeller } from './getSeller';
import { SellersCollection } from './index';

/**
 * Deletes seller from the collection. If deleting multiple you
 * must pass deletionId as it will allow you to tract the deleted entities
 *
 * @param sellerId - The ID of the seller you want to delete
 * @param deletionId - The tracker for the deletion
 */
export const deleteSeller = async (sellerId: string, deletionId = v4()): Promise<IDeletedEntity<ISeller>> => {
  const latestSellerSnapshot = await getSeller(sellerId, false);

  if (!latestSellerSnapshot) {
    logger.notice(`Cannot delete seller with ID ${sellerId} cause it does not exist`);

    return null;
  }

  logger.notice(`Deleting seller with ID ${sellerId}`, {
    snapshot: latestSellerSnapshot
  });

  // Delete the seller
  await SellersCollection.doc(sellerId).delete();

  logger.debug('Seller was successfully deleted. Creating deleted entity', {
    seller: latestSellerSnapshot
  });

  // Save the deleted entity
  return deletedDb.add<ISeller>(latestSellerSnapshot, deletionId);
};