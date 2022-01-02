import { firestore } from 'firebase-admin';
import { CommonError } from '../../../util/errors';
import { IBillingDetailsUpdate } from '../../../shared/interfaces/payments/billingDetails/IBillingDetailsUpdate';
import { BillingDetailsCollection } from './index';


export const updateBillingDetails = async (billingDetails: IBillingDetailsUpdate, userId: string): Promise<IBillingDetailsUpdate> => {
    const billingDetailsDoc = {
        ...billingDetails,

        updatedAt: firestore.Timestamp.now()
    };

    try {
        const res = await BillingDetailsCollection.where('userId', '==', userId).get();
        await res.docs[0].ref.update(billingDetailsDoc);
    } catch (e) {
        throw new CommonError('Could not update billing details', e)
    }

    return billingDetailsDoc;
};
