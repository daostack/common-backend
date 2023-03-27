import { TransactionManager } from '../../util/dbutils/TransactionManager';
import { removeCommonMember } from '../../commons/business';
import { commonsDb } from '../../commons/db/common';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';

export const revokeMembership = async (subscription: Subscription, manager?: TransactionManager): Promise<void> => {
  const common = await commonsDb.get(subscription.commonId, true, manager)

  await removeCommonMember(common, subscription.userId, manager)
};
