import { PERMISSION } from '../../shared/enums/PERMISSION';
import { commonsDb } from '../db';

export const getCommonModerators = async (commonId: string): Promise<string[]> => {
  const common = await commonsDb.get(commonId);

  const moderators = common.members
                      .filter(
                        member =>
                          (member.permission === PERMISSION.moderator)
                      )
                      .map(
                        member =>
                          member.userId
                      );

  moderators.push(common.metadata.founderId);

  return moderators;
};
