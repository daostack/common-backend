import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';

export const revokeMembership = async (subscription: Subscription): Promise<void> => {
  logger.info('should revoke subsription for common', {
    commonId: subscription.metadata.common.id
  });
};
