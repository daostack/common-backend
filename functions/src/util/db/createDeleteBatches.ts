import { db } from "../../settings";

/**
 * Given an array of document references, splits the delete operations into
 * batches of up to 500 documents.
 *
 * @param docRefs The document references to delete.
 * @returns An array of WriteBatches containing the delete operations.
 */
export const createDeleteBatches = (
  docRefs: FirebaseFirestore.DocumentReference[]
): FirebaseFirestore.WriteBatch[] => {
  const batches: FirebaseFirestore.WriteBatch[] = [];
  let batch = db.batch();

  docRefs.forEach((docRef, index) => {
    batch.delete(docRef);

    if (index % 500 === 0) {
      batches.push(batch);
      batch = db.batch();
    } else if (index === docRefs.length - 1) {
      batches.push(batch);
    }
  });

  return batches;
};
