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
        ...(governance.circles[2] && {
          2: {
            name: "Admin",
            allowedActions: {
              LEAVE_CIRCLE: true,
            },
          },
        }),
      };
      await governanceDoc.ref.set(
        {
          actions: {
            DELETE_COMMON: true,
          },
          circles: circlesUpdate,
        },
        { merge: true }
      );
    })
  );
};

(async () => await migration())();
