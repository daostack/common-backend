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
        const common = await commonsDb.get(governance.commonId, false);
        if (!common?.directParent || !common.rootCommonId) return;
        let rootGovernance = governanceDocs
          .find((doc) => doc.data().commonId === common.rootCommonId)
          ?.data() as Governance;
        if (!rootGovernance) {
          throw new Error("Root governance not found");
        }

        const isDerivedTemplate = Object.values(governance.circles).some(
          (circle) =>
            circle.accessLevel === "inherit" ||
            (circle.accessLevel === "open" && circle.autoJoin)
        );
        if (!isDerivedTemplate) {
          return;
        }

        await runManagerTransactionBatch(async (manager) => {
          const dbConfig: DbOperationConfig = {
            type: DbOperationType.TransactionManager,
            manager,
          };

          const circlesUpdate = Object.entries(governance.circles).reduce(
            (acc, [key, circle]) => {
              const rootCircle = Object.values(rootGovernance.circles).find(
                (c) => c.name === circle.name
              );
              if (!rootCircle) {
                return acc;
              }

              return {
                ...acc,
                [key]: {
                  derivedFrom: {
                    governanceId: rootGovernance.id,
                    circleId: rootCircle.id,
                  },
                },
              };
            },
            {}
          );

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
