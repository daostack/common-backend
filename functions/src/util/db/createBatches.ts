import { db } from "../../settings";

/**
 * Given an array of documents and a modify function, split the modifications into
 * batches of up to 500 documents. The modify function should return an operation to
 * be added to a WriteBatch.
 *
 * @param documents The documents to modify.
 * @param modify A function that takes a document and returns a WriteBatch operation.
 * @returns An array of WriteBatches containing the modifications.
 */
export const createBatches = <T>(
  documents: T[],
  modify: (doc: T, batch: FirebaseFirestore.WriteBatch) => void
): FirebaseFirestore.WriteBatch[] => {
  const batches: FirebaseFirestore.WriteBatch[] = [];
  let batch = db.batch();

  documents.forEach((doc, index) => {
    modify(doc, batch);

    if (index % 500 === 0) {
      batches.push(batch);
      batch = db.batch();
    } else if (index === documents.length - 1) {
      batches.push(batch);
    }
  });

  return batches;
};
