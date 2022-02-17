import * as yup from "yup";
import { firestore } from "firebase-admin";
import { bankAccountDetailsValidationSchema } from "../../../schemas/bankAccountsValidationSchema";

export interface IBankAccountDetails
  extends yup.InferType<typeof bankAccountDetailsValidationSchema> {
  createdAt?: firestore.Timestamp;

  updatedAt?: firestore.Timestamp;

  userId: string;
}

export type IOnlyBankAccountDetails = Omit<
  IBankAccountDetails,
  "updatedAt" | "createdAt" | "userId"
>;
