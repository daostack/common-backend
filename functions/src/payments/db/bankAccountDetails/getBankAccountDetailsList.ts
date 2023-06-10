import { Query } from "firebase-admin/firestore";

import { IBankAccountDetails } from "../../../shared/interfaces";
import { BankAccountDetailsCollection } from "./BankAccountDetailsCollection";

interface IBankAccountDetailsListOptions {
  userId?: string;
}

export const getBankAccountDetailsList = async (
  options: IBankAccountDetailsListOptions
): Promise<IBankAccountDetails[]> => {
  let bankAccountDetailsQuery: Query = BankAccountDetailsCollection;

  if (options.userId) {
    bankAccountDetailsQuery = bankAccountDetailsQuery.where(
      "userId",
      "==",
      options.userId
    );
  }

  return (await bankAccountDetailsQuery.get()).docs.map((x) =>
    x.data()
  ) as IBankAccountDetails[];
};
