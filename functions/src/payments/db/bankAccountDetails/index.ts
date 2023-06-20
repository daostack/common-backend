import { addBankAccountDetails } from "./addBankAccountDetails";
import { updateBankAccountDetails } from "./updateBankAccountDetails";
import { getBankAccountDetails } from "./getBankAccountDetails";
import { getBankAccountDetailsList } from "./getBankAccountDetailsList";
import { deleteBankAccountDetails } from "./deleteBankAccountDetails";

export const BankAccountDetailsDb = {
  /**
   * Get exactly one BankAccountDetails from the firestore
   * by the BankAccountDetails's document ID. Throws NotFound
   * if not found
   */
  get: getBankAccountDetails,

  getMany: getBankAccountDetailsList,

  /**
   * Save a BankAccountDetails to the database
   */
  add: addBankAccountDetails,

  /**
   * Update existing BankAccountDetails in the database
   */
  update: updateBankAccountDetails,

  /**
   * Delete BankAccountDetails from the BankAccountDetails collection
   */
  delete: deleteBankAccountDetails,
};
