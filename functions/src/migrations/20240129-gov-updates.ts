import { commonsDb } from "../commons/db/common";
import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";

const migration = async () => {
  const governanceDocs = (await db.collection(COLLECTIONS.Governance).get())
    .docs;

  await Promise.all(
    governanceDocs.map(async (governanceDoc) => {
      const governance = governanceDoc.data();
      const common = await commonsDb.get(governance.commonId, false);
      if (!common?.directParent) return;
      const circlesUpdate = {
        ...(governance.circles[0] &&
          governance.circles[0].accessLevel !== "inherit" && {
            0: {
              accessLevel: "open",
            },
          }),
        ...(governance.circles[1] &&
          governance.circles[1].accessLevel !== "inherit" && {
            1: {
              accessLevel: "close",
            },
          }),
        ...(governance.circles[2] &&
          governance.circles[2].accessLevel !== "inherit" && {
            2: {
              accessLevel: "close",
            },
          }),
      };
      await governanceDoc.ref.set(
        {
          circles: circlesUpdate,
        },
        { merge: true }
      );
    })
  );
};

(async () => await migration())();
