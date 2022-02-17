import { db } from "../../../util";
import { COLLECTIONS } from "../../../shared/enums/COLLECTIONS";
import { IPayment } from "../../../shared/interfaces/payments/IPayment"; // new generic type
import { addPayment } from "./addPayment";
import { updatePayment } from "./updatePayment";
import { getPayments } from "./getPayments";
import { getPayment } from "./getPayment";
import { deletePayment } from "./deletePayment";

export const PaymentsCollection = db
  .collection(COLLECTIONS.Payments)
  .withConverter<IPayment>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IPayment {
      return snapshot.data() as IPayment;
    },

    toFirestore(
      object: IPayment | Partial<IPayment>
    ): FirebaseFirestore.DocumentData {
      return object;
    },
  });

export const paymentDb = {
  /**
   * Get exactly one payment from the firestore
   * by the payment's document ID. Throws NotFound
   * if not found
   */
  get: getPayment,

  /**
   * Get array of payments by choosing some
   * options. The payment in the returned array are matching
   * all requirements
   */
  getMany: getPayments,

  /**
   * Save a payment to the database
   */
  add: addPayment,

  /**
   * Update existing payment in the database
   */
  update: updatePayment,

  /**
   * Delete payment from the payments collection and
   * created deleted entity for it
   */
  delete: deletePayment,
};
