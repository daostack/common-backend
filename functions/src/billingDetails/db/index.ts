import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { createBillingDetails } from '../db/createBillingDetails';

export const BillingDetailsCollection = db.collection(COLLECTIONS.BillingDetails);

export const billingDetailsDb = {
	createBillingDetails
}