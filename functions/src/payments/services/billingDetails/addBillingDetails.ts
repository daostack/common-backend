import { ArgumentError } from '../../../util/errors';
import {
    IBillingDetails
} from '../../../shared/interfaces/payments/billingDetails/IBillingDetails';
import { BillingDetailsDb } from '../../db/billingDetails';

export const addBillingDetails = async (details: IBillingDetails): Promise<IBillingDetails> => {

    let existingBillingDetails;

    try {
        existingBillingDetails = await BillingDetailsDb.get(details.userId);
        if (existingBillingDetails) {
            return new ArgumentError('Billing details for user already exist. Use update.')
        }
    } catch (e) {
        return await BillingDetailsDb.add(details)
    }
}

