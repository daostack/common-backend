import { CommonError } from "../../../util/errors";
import { BankAccountDetailsCollection } from "./BankAccountDetailsCollection";

export const deleteBankAccountDetails = async (userId: string) => {
  try {
    const res = await BankAccountDetailsCollection.where(
      "userId",
      "==",
      userId
    ).get();
    await res.docs[0].ref.delete();

    return res.docs[0].data();
  } catch (e) {
    throw new CommonError("Could not delete bank account details", e);
  }
};
