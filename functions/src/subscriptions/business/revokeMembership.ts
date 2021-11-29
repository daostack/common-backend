import { ISubscriptionEntity } from 'types';

export const revokeMembership = async (subscription: ISubscriptionEntity): Promise<void> => {
  logger.info('should revoke subsription for common', {
	  commonId: subscription.metadata.common.id
  });
};
