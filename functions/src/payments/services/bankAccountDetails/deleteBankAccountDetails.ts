import { BankAccountDetailsDb } from "../../db/bankAccountDetails";

export const deleteBankAccountDetails = async (userId: string) =>
  await BankAccountDetailsDb.delete(userId);
