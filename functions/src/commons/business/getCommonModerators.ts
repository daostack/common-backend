import { commonsDb } from '../db';

export const getCommonModerators = async (commonId: string): Promise<string[]> => {
  const common = await commonsDb.get(commonId);

  return [common.founderId]
};
