import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { WriteBatch } from "firebase-admin/firestore";

const migration = async () => {
  const governancesSnap = await db.collection(COLLECTIONS.Governance).get();
  const batches: WriteBatch[] = [];
  governancesSnap.docs.forEach(async (governanceDoc) => {
    const batch = db.batch();
    batch.set(
      governanceDoc.ref,
      {
        discussions: {
          defaultVisibility: 0,
        },
      },
      { merge: true }
    );
    batches.push(batch);
  });

  return await Promise.all(batches.map((batch) => batch.commit()));
};

(async () => {
  await migration();
})();
