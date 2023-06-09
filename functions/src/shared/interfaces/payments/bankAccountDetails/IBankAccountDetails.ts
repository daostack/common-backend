import { InferType } from "yup";
import { Timestamp } from "firebase-admin/firestore";
import { bankAccountDetailsValidationSchema } from "../../../schemas";

export interface IBankAccountDetails
  extends InferType<typeof bankAccountDetailsValidationSchema> {
  createdAt?: Timestamp;

  updatedAt?: Timestamp;

  userId: string;
}

export type IOnlyBankAccountDetails = Omit<
  IBankAccountDetails,
  "updatedAt" | "createdAt" | "userId"
>;
