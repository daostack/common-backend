import * as yup from 'yup';
import { firestore } from 'firebase-admin';
import { IOnlyBillingDetails } from '../../payments/billingDetails/IBillingDetails';
import { bankAccountDetailsValidationSchema } from '../../../schemas/bankAccountsValidationSchema';

export interface IBankAccountDetails extends yup.InferType<typeof bankAccountDetailsValidationSchema> {
    createdAt?: firestore.Timestamp

    updatedAt?: firestore.Timestamp

    userId: string,

    billingDetails: IOnlyBillingDetails,
}

export type IOnlyBankAccountDetails = Omit<IBankAccountDetails, 'updatedAt' | 'createdAt' | 'userId'>
