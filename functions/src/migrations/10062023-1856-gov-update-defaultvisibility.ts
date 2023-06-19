import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { WriteBatch } from "firebase-admin/firestore";

const migration = async () => {
  const governancesSnap = await db.collection(COLLECTIONS.Governance).get();
  const batches: WriteBatch[] = [];
  governancesSnap.docs.forEach(async (governanceDoc) => {
    const batch = db.batch();
    const governance = governanceDoc.data();
    batch.set(
      governanceDoc.ref,
      {
        discussions: {
          defaultVisibility: governance.circles[0].id,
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
