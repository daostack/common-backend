import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";

const migration = async () => {
  const governanceDocs = (await db.collection(COLLECTIONS.Governance).get())
    .docs;

  await Promise.all(
    governanceDocs.map(async (governanceDoc) => {
      const governance = governanceDoc.data();
      const circlesUpdate = {
        ...(governance.circles[0] && {
          0: {
            name: "Follower",
            allowedActions: {
              LEAVE_CIRCLE: true,
            },
          },
        }),
        ...(governance.circles[1] && {
          1: {
            name: "Contributor",
            allowedActions: {
              LEAVE_CIRCLE: true,
            },
          },
        }),
        ...(governance.circles[2] && {
          2: {
            name: "Admin",
            allowedActions: {
              LEAVE_CIRCLE: true,
            },
          },
        }),
      };
      for (const circleIndex of Object.keys(governance.circles)) {
        const circle = governance.circles[circleIndex];
        if (circle.type === "project") {
          circlesUpdate[circleIndex] = {
            ...circlesUpdate[circleIndex],
            autoJoin: true,
          };
        }
      }
      await governanceDoc.ref.set(
        {
          actions: {
            LEAVE_CIRCLE: true,
          },
          circles: circlesUpdate,
        },
        { merge: true }
      );
    })
  );
};

(async () => await migration())();
