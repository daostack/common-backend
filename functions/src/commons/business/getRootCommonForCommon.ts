import { isNil } from "lodash";
import { commonsDb } from "../db/common";
import { Common } from "../../shared/interfaces";
import { DbOperationConfig, DbOperationType } from "../../util";

export const getRootCommonForCommon = async (
  commonId: string,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
): Promise<Common | undefined> => {
  if (isNil(commonId)) {
    return undefined;
  }

  const common = await commonsDb.get(commonId, false, dbConfig);

  if (common?.directParent?.commonId) {
    return getRootCommonForCommon(common.directParent.commonId, dbConfig);
  } else {
    return common;
  }
};
