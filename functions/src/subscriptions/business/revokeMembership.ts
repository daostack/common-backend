import { ISubscription } from "../../shared/interfaces/ISubscription";

export const revokeMembership = async (
  subscription: ISubscription
): Promise<void> => {
  logger.info("should revoke subsription for common", {
    commonId: subscription.metadata.common.id,
  });
};
