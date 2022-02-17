import { db } from "../../../util";
import { COLLECTIONS } from "../../../shared/enums/COLLECTIONS";
import { IBankAccountDetails } from "../../../shared/interfaces/payments/bankAccountDetails/IBankAccountDetails";
import { addBankAccountDetails } from "./addBankAccountDetails";
import { updateBankAccountDetails } from "./updateBankAccountDetails";
import { getBankAccountDetails } from "./getBankAccountDetails";
import { getBankAccountDetailsList } from "./getBankAccountDetailsList";
import { deleteBankAccountDetails } from "./deleteBankAccountDetails";

export const BankAccountDetailsCollection = db
  .collection(COLLECTIONS.bankAccountDetails)
  .withConverter<IBankAccountDetails>({
    fromFirestore(
      snapshot: FirebaseFirestore.QueryDocumentSnapshot
    ): IBankAccountDetails {
      return snapshot.data() as IBankAccountDetails;
    },

    toFirestore(
      object: IBankAccountDetails | Partial<IBankAccountDetails>
    ): FirebaseFirestore.DocumentData {
      return object;
    },
  });

/**
 * The BankAccountDetails document id is the user id
 */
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
