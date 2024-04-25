import {
  Change,
  DocumentSnapshot,
  FirestoreEvent,
  onDocumentWritten,
} from "firebase-functions/v2/firestore";
import {
  DbOperationConfig,
  DbOperationType,
  createEvent,
  runManagerTransaction,
  runTriggerMiddlewares,
} from "../../util";
import {
  COLLECTIONS,
  COMMON_REGISTERED,
  EVENT_TYPES,
} from "../../shared/enums";
import { v5 } from "uuid";
import { Common } from "../../shared/interfaces";
import { commonFlatTreeDb } from "../db/commonFlatTree";
import { commonsDb } from "../db/common";
import { governanceDb } from "../../governance/db";

export const onCommonWritten = onDocumentWritten(
  {
    document: `/${COLLECTIONS.Commons}/{id}`,
    memory: "512MiB",
  },
  (event) =>
    runTriggerMiddlewares(async () => {
      if (!event.data) return;
      await createWhitelistEvent(event);
    })
);

async function createWhitelistEvent(
  event: FirestoreEvent<
    Change<DocumentSnapshot> | undefined,
    {
      id: string;
    }
  >
) {
  const prevCommon = event.data?.before.data() as Common | undefined;
  const currCommon = event.data?.after.data() as Common | undefined;

  const promises = [];

  if (
    currCommon &&
    prevCommon &&
    currCommon.register === COMMON_REGISTERED.REGISTERED &&
    currCommon.register !== prevCommon.register
  ) {
    promises.push(
      createEvent({
        id: v5(event.id, "COMMON_UPDATED"),
        userId: currCommon.founderId,
        objectId: currCommon.id,
        type: EVENT_TYPES.COMMON_WHITELISTED,
      })
    );
  }

  if (
    (!prevCommon && currCommon) ||
    (currCommon &&
      prevCommon &&
      (prevCommon.listVisibility !== currCommon.listVisibility ||
        prevCommon.state !== currCommon.state ||
        prevCommon.id !== currCommon.id ||
        prevCommon.name !== currCommon.name ||
        prevCommon.image !== currCommon.image ||
        prevCommon.directParent?.commonId !==
          currCommon.directParent?.commonId))
  ) {
    promises.push(updateFlatTree(currCommon));
  }

  await Promise.allSettled(promises);
}

async function updateFlatTree(common: Common) {
  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };
    const governance = await governanceDb.get(
      { commonId: common.id },
      true,
      dbConfig
    );
    const rootCommonId = common.rootCommonId || common.id;
    let flatTree = await commonFlatTreeDb.get(
      { id: rootCommonId },
      false,
      dbConfig
    );

    if (!flatTree) {
      if (common.directParent) {
        const rootCommon = await commonsDb.get(rootCommonId, true, dbConfig);
        const rootGovernance = await governanceDb.get(
          { commonId: rootCommonId },
          true,
          dbConfig
        );
        flatTree = await commonFlatTreeDb.add(
          rootCommonId,
          {
            name: rootCommon.name,
            state: rootCommon.state,
            image: rootCommon.image,
            listVisibility: rootCommon.listVisibility,
            circles: rootGovernance.circles,
            spaces: {
              [common.id]: {
                name: common.name,
                id: common.id,
                state: common.state,
                image: common.image,
                parentId: common.directParent.commonId,
                listVisibility: common.listVisibility,
                circles: governance.circles,
              },
            },
          },
          dbConfig
        );
      } else {
        flatTree = await commonFlatTreeDb.add(
          common.id,
          {
            name: common.name,
            state: common.state,
            image: common.image,
            listVisibility: common.listVisibility,
            circles: governance.circles,
            spaces: {},
          },
          dbConfig
        );
      }
    } else {
      if (common.directParent) {
        await commonFlatTreeDb.update(
          { id: rootCommonId },
          {
            [`spaces.${common.id}`]: {
              name: common.name,
              id: common.id,
              state: common.state,
              image: common.image,
              parentId: common.directParent.commonId,
              listVisibility: common.listVisibility,
              circles: governance.circles,
            },
          },
          dbConfig
        );
      } else {
        await commonFlatTreeDb.update(
          { id: rootCommonId },
          {
            name: common.name,
            id: common.id,
            image: common.image,
            state: common.state,
            listVisibility: common.listVisibility,
            circles: governance.circles,
          },
          dbConfig
        );
      }
    }
  });
}
