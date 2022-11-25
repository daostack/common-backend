import * as yup from 'yup';
import { Timestamp } from 'firebase-admin/firestore';
import { bankAccountDetailsValidationSchema } from '../../../schemas/bankAccounts';

export interface IBankAccountDetails extends yup.InferType<typeof bankAccountDetailsValidationSchema> {
    createdAt?: Timestamp

    updatedAt?: Timestamp

    userId: string,
}

export type IOnlyBankAccountDetails = Omit<IBankAccountDetails, 'updatedAt' | 'createdAt' | 'userId'>
