import { removeCommonMember } from '../../commons/business';
import { commonsDb } from '../../commons/db/common';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';

export const revokeMembership = async (subscription: Subscription): Promise<void> => {
  const common = await commonsDb.get(subscription.commonId, true)

  await removeCommonMember(common, subscription.userId)
};
