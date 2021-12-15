import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;
import { BillingDetailsCollection } from './index';
import { v4 } from 'uuid';

export const createBillingDetails = async (billingDetails) : Promise<void> => {
	const billingDetailsDoc = {
		id: v4(),
		
		createdAt: Timestamp.now(),

		updatedAt: Timestamp.now(),

		...billingDetails
	}

	if (process.env.NODE_ENV === 'test') {
    billingDetailsDoc['testCreated'] = true;
  }

  await BillingDetailsCollection
  	.doc(billingDetailsDoc.id)
  	.set(billingDetailsDoc);

  	return billingDetailsDoc;

}