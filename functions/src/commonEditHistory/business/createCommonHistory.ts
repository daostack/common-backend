import { commonEditHistoryDb } from '../database';
import { ICommonEditHistory } from '../../shared/interfaces/commons/ICommonEditHistory';
import { ICommon } from '../../shared/interfaces/commons/ICommon';
import { ICommonUpdate } from '../../shared/interfaces/commons/ICommonUpdate';
import { IUpdatableCommon } from '../../shared/interfaces/commons/IUpdatableCommon';

export const createCommonHistory = async (payload: ICommonUpdate, originalCommon: ICommon): Promise<ICommonEditHistory> => {
  const { changes, userId } = payload;

  return commonEditHistoryDb.add(originalCommon, changes as IUpdatableCommon, userId);
};
