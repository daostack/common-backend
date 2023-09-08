import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";

const migration = async () => {
  const governanceDocs = (await db.collection(COLLECTIONS.Governance).get())
    .docs;

  await Promise.all(
    governanceDocs.map(async (governanceDoc) => {
      await governanceDoc.ref.update({
        autoFollow: false,
      });
    })
  );
};

(async () => await migration())();
