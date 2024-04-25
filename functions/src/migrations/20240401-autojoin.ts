import { autoJoinCircles } from "../commons/business/autoJoinCircles";
import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { Governance } from "../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransactionBatch,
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

          const members = await CommonMembersSubcollectionDb.getMany(
            { commonId: governance.commonId },
            false
          );
          await Promise.all(
            members.map(async (member) => {
              await autoJoinCircles(
                { commonMember: member, governance },
                dbConfig
              );
            })
          );
        });
      })
    )
  );
};

(async () => await migration())();
