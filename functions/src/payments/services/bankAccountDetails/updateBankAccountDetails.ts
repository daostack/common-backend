import { BankAccountDetailsDb } from "../../db/bankAccountDetails";
import { IOnlyBankAccountDetails } from "../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails";

export const updateBankAccountDetails = async (
  details: Partial<IOnlyBankAccountDetails>,
  userId: string
): Promise<Partial<IOnlyBankAccountDetails>> =>
  await BankAccountDetailsDb.update(details, userId);
