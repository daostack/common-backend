import { DbOperationConfig, DbOperationType, whereOperation } from "../../util";
import { CommonsCollection } from "../db/common/CommonsCollection";

export const getSubcommonsByCommonId = async (
  commonId: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  // Query for commons where the direct parent's commonId is the current commonId
  const snapshot = await whereOperation(
    dbConfig,
    CommonsCollection.where("directParent.commonId", "==", commonId)
  );

  return snapshot.docs.map((doc) => doc.data());
};
