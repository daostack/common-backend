import pLimit from "p-limit";
import { GovernanceCollection } from "../governance/db/GovernanceCollection";

const migration = async () => {
  const governanceDocs = (await GovernanceCollection.get()).docs;

  const limit = pLimit(5);

  await Promise.all(
    governanceDocs.map((governanceDoc) =>
      limit(async () => {
        const governance = governanceDoc.data();
        if (!governance) {
          return;
        }

        const circleIds = Object.values(governance.circles).map(
          (circle) => circle.id
        );

        if (
          governance.discussions.defaultVisibility &&
          !circleIds.includes(governance.discussions.defaultVisibility) &&
          circleIds[0]
        ) {
          console.log(
            `Fixing default visibility for common ${governance.commonId}`
          );
          await governanceDoc.ref.update({
            "discussions.defaultVisibility": circleIds[0],
          });
        }
      })
    )
  );
};

(async () => await migration())();
