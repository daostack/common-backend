import { isNil } from "lodash";
import { commonsDb } from "../db/common";
import { Common } from "../../shared/interfaces";

export const getRootCommonForCommon = async (
  commonId: string
): Promise<Common | undefined> => {
  if (isNil(commonId)) {
    return undefined;
  }

  const common = await commonsDb.get(commonId, false);

  if (common?.directParent?.commonId) {
    return getRootCommonForCommon(common.directParent.commonId);
  } else {
    return common;
  }
};
