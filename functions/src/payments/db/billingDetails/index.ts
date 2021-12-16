import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { IBillingDetails } from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { addBillingDetails } from './addBillingDetails';
import { updateBillingDetails } from './updateBillingDetails';
import { getBillingDetails } from './getBillingDetails';
import { deleteBillingDetails } from './deleteBillingDetails';

export const BillingDetailsCollection = db.collection(COLLECTIONS.billingDetails)
  .withConverter<IBillingDetails>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IBillingDetails {
      return snapshot.data() as IBillingDetails;
    },

    toFirestore(object: IBillingDetails | Partial<IBillingDetails>): FirebaseFirestore.DocumentData {
      return object;
    }
  });

/**
 * The BillingDetails document id is the user id
 */
export const BillingDetailsDb = {
  /**
   * Get exactly one BillingDetails from the firestore
   * by the BillingDetails's document ID. Throws NotFound
   * if not found
   */
  get: getBillingDetails,

  /**
   * Save a BillingDetails to the database
   */
  add: addBillingDetails,

  /**
   * Update existing BillingDetails in the database
   */
  update: updateBillingDetails,

  /**
   * Delete BillingDetails from the BillingDetails collection
   */
  delete: deleteBillingDetails
};