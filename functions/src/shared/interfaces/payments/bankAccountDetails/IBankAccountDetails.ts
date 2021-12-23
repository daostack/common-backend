import * as yup from 'yup';
import { firestore } from 'firebase-admin';
import { ICardMetadata } from '../cards/ICardMetadata'
import {IOnlyBillingDetails} from 'functions/src/shared/interfaces/payments/billingDetails/IBillingDetails';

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

    /**
     * Account holder full name.
    */
    accountHolderFullName: yup.string().required(),
});

export interface IBankAccountDetails extends yup.InferType<typeof IBankAccountDetailsValidationSchema> {
    createdAt?: firestore.Timestamp

    updatedAt?: firestore.Timestamp

    billingDetails: IOnlyBillingDetails,
}

export type IOnlyBankAccountDetails = Omit<IBankAccountDetails, 'updatedAt' | 'createdAt'>