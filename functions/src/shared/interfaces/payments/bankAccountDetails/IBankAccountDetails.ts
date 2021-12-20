import * as yup from 'yup';
import { firestore } from 'firebase-admin';

export const IBankAccountDetailsValidationSchema = yup.object({
    /**
    * Id Number of the bank account holder.
    */
    idNumber: yup.number().required(),

    /**
     * Bank name.
    */

    bankName: yup.string().required(),

    /**
     * Branch number.
    */
    branchNumber: yup.number().required(),

    /**
     * Account number.
    */
    accountNumber: yup.number().required(),
});

export interface IBankAccountDetails extends yup.InferType<typeof IBankAccountDetailsValidationSchema> {
    createdAt?: firestore.Timestamp

    updatedAt?: firestore.Timestamp
}

export type IOnlyBankAccountDetails = Omit<IBankAccountDetails, 'updatedAt' | 'createdAt'>