import { commonEditHistoryDb } from "../database";
import { ICommonEditHistory } from "../../shared/interfaces/ICommonEditHistory";
import { ICommon } from "../../shared/interfaces/ICommon";
import { ICommonUpdate } from "../../shared/interfaces/ICommonUpdate";
import { IUpdatableCommon } from "../../shared/interfaces/IUpdatableCommon";

export const createCommonHistory = async (
  payload: ICommonUpdate,
  originalCommon: ICommon
): Promise<ICommonEditHistory> => {
  const { changes, userId } = payload;

  return commonEditHistoryDb.add(
    originalCommon,
    changes as IUpdatableCommon,
    userId
  );
};
