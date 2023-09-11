import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";

const migration = async () => {
  const governanceDocs = (await db.collection(COLLECTIONS.Governance).get())
    .docs;

  await Promise.all(
    governanceDocs.map(async (governanceDoc) => {
      const circlesUpdate = {
        2: {
          allowedActions: {
            MOVE_TO_HERE: true,
            LINK_TO_HERE: true,
            MOVE_FROM_HERE: true,
            LINK_FROM_HERE: true,
          },
        },
      };

      await governanceDoc.ref.set(
        {
          actions: {
            MOVE_TO_HERE: true,
            LINK_TO_HERE: true,
            MOVE_FROM_HERE: true,
            LINK_FROM_HERE: true,
          },
          circles: circlesUpdate,
        },
        { merge: true }
      );
    })
  );
};

(async () => await migration())();
