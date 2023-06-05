import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { ProposalResolutionType } from "../shared/interfaces";
import { WriteBatch } from "firebase-admin/firestore";

const migration = async () => {
  const proposalsSnap = await db.collection(COLLECTIONS.Proposals).get();
  const batches: WriteBatch[] = [];
  proposalsSnap.docs.forEach(async (proposalDoc) => {
    const batch = db.batch();
    batch.update(
      proposalDoc.ref,
      {
        resolutionType: ProposalResolutionType.WAIT_FOR_EXPIRATION,
      },
    );
    batches.push(batch);
  });

  return await Promise.all(batches.map((batch) => batch.commit()));
};

(async () => {
  await migration();
})();
