import { commonsDb } from "../commons/db/common";
import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { Governance } from "../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransactionBatch,
  setOperation,
} from "../util";
import pLimit from "p-limit";

const migration = async () => {
  const governanceDocs = (await db.collection(COLLECTIONS.Governance).get())
    .docs;

  const limit = pLimit(5);

  await Promise.all(
    governanceDocs.map((governanceDoc) =>
      limit(async () => {
        const governance = governanceDoc.data() as Governance;

        await runManagerTransactionBatch(async (manager) => {
          const dbConfig: DbOperationConfig = {
            type: DbOperationType.TransactionManager,
            manager,
          };

          const circlesUpdate = Object.entries(governance.circles).reduce(
            (acc, [key, circle]) => {
              if (
                circle.accessLevel !== "inherit" ||
                !("inheritGovernanceId" in circle)
              ) {
                return acc;
              }

              return {
                ...acc,
                [key]: {
                  inheritFrom: {
                    governanceId: circle.inheritGovernanceId,
                    circleId: circle.id,
                  },
                },
              };
            },
            {}
          );

          if (Object.keys(circlesUpdate).length === 0) {
            return;
          }
          console.log("Set governance", { circles: circlesUpdate });
          await setOperation(
            dbConfig,
            governanceDoc.ref,
            {
              circles: circlesUpdate,
            },
            { merge: true }
          );
        });
      })
    )
  );
};

(async () => await migration())();
