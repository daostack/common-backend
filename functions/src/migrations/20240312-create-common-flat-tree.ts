import { CommonsCollection } from "../commons/db/common/CommonsCollection";
import { commonFlatTreeDb } from "../commons/db/commonFlatTree";
import { BaseEntity, CommonFlatTree } from "../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
  whereOperation,
} from "../util";

const migration = async () => {
  const commonDocs = await whereOperation(
    { type: DbOperationType.NonAtomic },
    CommonsCollection
  ).then((snapshot) => snapshot.docs);

  const data = commonDocs.reduce<
    Record<string, Omit<CommonFlatTree, keyof BaseEntity> & { id: string }>
  >((acc, commonDoc) => {
    const common = commonDoc.data();
    const rootCommonId = common.rootCommonId || common.id;
    if (!acc[rootCommonId]) {
      if (common.directParent) {
        const rootCommonDoc = commonDocs.find((doc) => doc.id === rootCommonId);
        if (!rootCommonDoc) {
          throw new Error(
            `Root common ${rootCommonId} not found for common ${common.id}`
          );
        }
        const rootCommon = rootCommonDoc.data();
        acc[rootCommonId] = {
          name: rootCommon.name,
          id: rootCommon.id,
          image: rootCommon.image,
          state: rootCommon.state,
          listVisibility: rootCommon.listVisibility,
          spaces: {
            [common.id]: {
              name: common.name,
              id: common.id,
              image: common.image,
              parentId: common.directParent.commonId,
              state: common.state,
              listVisibility: common.listVisibility,
            },
          },
        };
      } else {
        acc[rootCommonId] = {
          name: common.name,
          id: common.id,
          image: common.image,
          state: common.state,
          listVisibility: common.listVisibility,
          spaces: {},
        };
      }
    } else {
      if (common.directParent) {
        acc[rootCommonId].spaces[common.id] = {
          name: common.name,
          id: common.id,
          image: common.image,
          parentId: common.directParent.commonId,
          state: common.state,
          listVisibility: common.listVisibility,
        };
      } else {
        acc[rootCommonId].name = common.name;
        acc[rootCommonId].image = common.image;
        acc[rootCommonId].id = common.id;
        acc[rootCommonId].state = common.state;
      }
    }
    return acc;
  }, {});

  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.TransactionManager,
      manager,
    };
    await Promise.all(
      Object.entries(data).map(async ([rootCommonId, treeData]) => {
        await commonFlatTreeDb.add(rootCommonId, treeData, dbConfig);
      })
    );
  });
};

(async () => await migration())();
