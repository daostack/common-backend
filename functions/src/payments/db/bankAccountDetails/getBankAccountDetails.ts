import { CommonError } from "../../../util/errors";
import { IBankAccountDetails } from "../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails";
import { BankAccountDetailsCollection } from "./index";

export const getBankAccountDetails = async (
  userId: string
): Promise<IBankAccountDetails> => {
  try {
    const res = await BankAccountDetailsCollection.where(
      "userId",
      "==",
      userId
    ).get();
    return res.docs[0]?.data();
  } catch (e) {
    throw new CommonError("Could not get bank account details", e);
  }
};
