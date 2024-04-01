import { COLLECTIONS } from "../../shared/enums";
import { DbOperationType, runTriggerMiddlewares } from "../../util";
import { onDocumentUpdated } from "firebase-functions/v2/firestore";
import { commonFlatTreeDb } from "../db/commonFlatTree";
import { Governance } from "../../shared/interfaces";
import { commonsDb } from "../db/common";

export const onGovernanceUpdated = onDocumentUpdated(
  {
    document: `/${COLLECTIONS.Governance}/{governanceId}`,
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      const governance = event.data.after.data() as Governance;
      await updateCommonFlatTree(governance);
    })
);

async function updateCommonFlatTree(governance: Governance) {
  const common = await commonsDb.get(governance.commonId, true);
  const rootCommonId = common.rootCommonId || common.id;
  if (common.directParent) {
    await commonFlatTreeDb.update(
      { id: rootCommonId },
      {
        [`spaces.${common.id}`]: {
          circles: governance.circles,
        },
      },
      { type: DbOperationType.NonAtomic }
    );
  } else {
    await commonFlatTreeDb.update(
      { id: rootCommonId },
      {
        circles: governance.circles,
      },
      { type: DbOperationType.NonAtomic }
    );
  }
}
