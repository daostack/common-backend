import * as yup from 'yup';
import { firestore } from 'firebase-admin';
import { billingDetailsValidationSchema } from '../../../schemas/billingDetailsValidationSchema';

export interface IBillingDetails extends yup.InferType<typeof billingDetailsValidationSchema> {
    createdAt?: firestore.Timestamp

    updatedAt?: firestore.Timestamp

    userId: string
}

export type IOnlyBillingDetails = Omit<IBillingDetails, 'updatedAt' | 'createdAt' | 'userId'>
