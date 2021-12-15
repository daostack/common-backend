import { ArgumentError } from '../../../util/errors';
import { BillingDetailsDb } from '../../db/billingDetails';
import {
    IBillingDetailsUpdate
} from '../../../shared/interfaces/payments/billingDetails/IBillingDetailsUpdate';

export const updateBillingDetails = async (details: IBillingDetailsUpdate): Promise<IBillingDetailsUpdate> => 
    await BillingDetailsDb.update(details)