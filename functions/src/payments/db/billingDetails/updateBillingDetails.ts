import { firestore } from 'firebase-admin';
import { CommonError } from '../../../util/errors';
import { IBillingDetailsUpdate } from '../../../shared/interfaces/payments/billingDetails/IBillingDetailsUpdate';
import { BillingDetailsCollection } from './index';


export const updateBillingDetails = async (billingDetails: IBillingDetailsUpdate): Promise<IBillingDetailsUpdate> => {
    const billingDetailsDoc = {
        ...billingDetails,
        
        updatedAt: firestore.Timestamp.now()
    };

    try {
        await BillingDetailsCollection.doc(billingDetails.userId).update(billingDetailsDoc);
    } catch (e) {
        throw new CommonError('could not update billing details', billingDetailsDoc)
    }

    logger.info('Updating billing details', {
        updatedBillingDetails: billingDetailsDoc,
        updatedAt: billingDetailsDoc.updatedAt
    });

    return billingDetailsDoc;
};