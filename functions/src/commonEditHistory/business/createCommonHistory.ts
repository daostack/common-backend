import { commonEditHistoryDb } from '../database';
import { ICommonEditHistory } from '../../shared/interfaces/commons/ICommonEditHistory';
import { Common } from '../../shared/interfaces/commons/Common';
import { ICommonUpdate } from '../../shared/interfaces/commons/ICommonUpdate';
import { IUpdatableCommon } from '../../shared/interfaces/commons/IUpdatableCommon';

export const createCommonHistory = async (payload: ICommonUpdate, originalCommon: Common): Promise<ICommonEditHistory> => {
  const { changes, userId } = payload;

  return commonEditHistoryDb.add(originalCommon, changes as IUpdatableCommon, userId);
};
