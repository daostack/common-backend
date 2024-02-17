import { removeCommonMember } from "../../commons/business";
import { commonsDb } from "../../commons/db/common";
import { Subscription } from "../../shared/interfaces";
import { AnyTransactionOperationConfig } from "../../util";

export const revokeMembership = async (
  subscription: Subscription,
  dbConfig: AnyTransactionOperationConfig
): Promise<void> => {
  const common = await commonsDb.get(subscription.commonId, true, dbConfig);

  await removeCommonMember(common, subscription.userId, dbConfig);
};
